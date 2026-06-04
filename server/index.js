import bcrypt from "bcryptjs";
import compression from "compression";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import { readDatabase, withoutPassword, writeDatabase } from "./store.js";

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "lb2-development-secret";

app.use(compression());
app.use(cors({ origin: ["http://127.0.0.1:5173", "http://localhost:5173"] }));
app.use(express.json());

function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: "2h"
  });
}

async function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Потрібна авторизація." });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const db = await readDatabase();
    const user = db.users.find((item) => item.id === payload.id);

    if (!user) {
      return res.status(401).json({ message: "Користувача не знайдено." });
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Недійсний або прострочений токен." });
  }
}

function normalizeCartItems(rawItems, products) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("Кошик порожній.");
  }

  return rawItems.map((item) => {
    const product = products.find((candidate) => candidate.id === Number(item.productId));
    const quantity = Number(item.quantity);

    if (!product || !Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Некоректний товар або кількість.");
    }

    if (quantity > product.stock) {
      throw new Error(`Недостатньо товару "${product.name}" на складі.`);
    }

    return {
      productId: product.id,
      quantity,
      price: product.price
    };
  });
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "LB2 product store" });
});

app.get("/api/products", async (req, res) => {
  const db = await readDatabase();
  const { category, search } = req.query;
  let result = db.products;

  if (category && category !== "Усі") {
    result = result.filter((product) => product.category === category);
  }

  if (search) {
    const query = search.toLowerCase();
    result = result.filter((product) =>
      `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query)
    );
  }

  res.json(result);
});

app.get("/api/categories", async (req, res) => {
  const db = await readDatabase();
  const categories = [...new Set(db.products.map((product) => product.category))];
  res.json(["Усі", ...categories]);
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: "Вкажіть ім'я, email і пароль від 6 символів." });
  }

  const db = await readDatabase();
  const exists = db.users.some((user) => user.email.toLowerCase() === email.toLowerCase());

  if (exists) {
    return res.status(409).json({ message: "Користувач з таким email уже існує." });
  }

  const user = {
    id: Date.now(),
    name,
    email: email.toLowerCase(),
    passwordHash: await bcrypt.hash(password, 10),
    role: "user"
  };

  db.users.push(user);
  await writeDatabase(db);

  res.status(201).json({ token: createToken(user), user: withoutPassword(user) });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const db = await readDatabase();
  const user = db.users.find((item) => item.email.toLowerCase() === String(email).toLowerCase());

  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
    return res.status(401).json({ message: "Невірний email або пароль." });
  }

  res.json({ token: createToken(user), user: withoutPassword(user) });
});

app.get("/api/me", authenticate, (req, res) => {
  res.json(withoutPassword(req.user));
});

app.post("/api/orders", authenticate, async (req, res) => {
  const db = await readDatabase();

  try {
    const items = normalizeCartItems(req.body.items, db.products);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const customer = {
      name: req.body.customer?.name || req.user.name,
      email: req.body.customer?.email || req.user.email,
      phone: req.body.customer?.phone || "",
      address: req.body.customer?.address || ""
    };

    const order = {
      id: Date.now(),
      userId: req.user.id,
      customer,
      items,
      total,
      status: "new",
      createdAt: new Date().toISOString()
    };

    for (const item of items) {
      const product = db.products.find((candidate) => candidate.id === item.productId);
      product.stock -= item.quantity;
    }

    db.orders.unshift(order);
    await writeDatabase(db);
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.get("/api/orders", authenticate, async (req, res) => {
  const db = await readDatabase();
  const productMap = new Map(db.products.map((product) => [product.id, product]));
  const userOrders = db.orders
    .filter((order) => order.userId === req.user.id)
    .map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        ...item,
        product: productMap.get(item.productId)
      }))
    }));

  res.json(userOrders);
});

app.get("/api/recommendations", authenticate, async (req, res) => {
  const db = await readDatabase();
  const purchasedIds = new Set(
    db.orders
      .filter((order) => order.userId === req.user.id)
      .flatMap((order) => order.items.map((item) => item.productId))
  );
  const purchasedCategories = new Set(
    db.products.filter((product) => purchasedIds.has(product.id)).map((product) => product.category)
  );

  const recommended = db.products
    .filter((product) => !purchasedIds.has(product.id))
    .sort((first, second) => {
      const categoryScore = Number(purchasedCategories.has(second.category)) - Number(purchasedCategories.has(first.category));
      return categoryScore || second.rating - first.rating;
    })
    .slice(0, 3);

  res.json(recommended);
});

app.use((req, res) => {
  res.status(404).json({ message: "Маршрут не знайдено." });
});

app.listen(PORT, () => {
  console.log(`Server started on http://127.0.0.1:${PORT}`);
});
