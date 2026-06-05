import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API_URL = "http://127.0.0.1:3000/api";
const currency = new Intl.NumberFormat("uk-UA", { style: "currency", currency: "UAH" });
const statusNames = {
  new: "Нове",
  processing: "В обробці",
  shipped: "Відправлено",
  delivered: "Доставлено"
};

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["Усі"]);
  const [category, setCategory] = useState("Усі");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [authError, setAuthError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [isOrderSubmitting, setIsOrderSubmitting] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const headers = useMemo(
    () => ({
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }),
    [token]
  );

  const cartDetails = useMemo(
    () =>
      cart.map((item) => ({
        ...item,
        product: products.find((product) => product.id === item.productId)
      })),
    [cart, products]
  );
  const cartTotal = cartDetails.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function showMessage(text, type = "info") {
    setMessage(text);
    setMessageType(type);
  }

  useEffect(() => {
    loadCatalog();
  }, [category, search]);

  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((response) => response.json())
      .then(setCategories)
      .catch(() => showMessage("Не вдалося завантажити категорії.", "error"));
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setOrders([]);
      setRecommendations([]);
      return;
    }

    fetch(`${API_URL}/me`, { headers })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then(setUser)
      .catch(logout);
    loadOrders();
    loadRecommendations();
  }, [token, headers]);

  async function loadCatalog() {
    const params = new URLSearchParams();
    if (category !== "Усі") params.set("category", category);
    if (search.trim()) params.set("search", search.trim());

    try {
      const response = await fetch(`${API_URL}/products?${params}`);
      setProducts(await response.json());
    } catch {
      showMessage("Сервер каталогу недоступний. Перевірте, чи запущено Node.js сервер.", "error");
    }
  }

  async function loadOrders() {
    const response = await fetch(`${API_URL}/orders`, { headers });
    if (response.ok) setOrders(await response.json());
  }

  async function loadRecommendations() {
    const response = await fetch(`${API_URL}/recommendations`, { headers });
    if (response.ok) setRecommendations(await response.json());
  }

  function addToCart(product) {
    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id);
      if (existing) {
        return current.map((item) =>
          item.productId === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item
        );
      }
      return [...current, { productId: product.id, quantity: 1 }];
    });
    showMessage(`${product.name} додано в кошик.`, "success");
  }

  function changeQuantity(productId, direction) {
    setCart((current) =>
      current
        .map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + direction } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  async function submitAuth(event) {
    event.preventDefault();
    setAuthError("");
    setIsAuthSubmitting(true);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const endpoint = authMode === "login" ? "login" : "register";

    try {
      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.message || "Не вдалося виконати вхід.");
        showMessage(data.message || "Не вдалося виконати вхід.", "error");
        return;
      }

      localStorage.setItem("token", data.token);
      setToken(data.token);
      setUser(data.user);
      showMessage("Вхід виконано успішно.", "success");
    } catch {
      setAuthError("Сервер авторизації недоступний.");
      showMessage("Сервер авторизації недоступний.", "error");
    } finally {
      setIsAuthSubmitting(false);
    }
  }

  async function submitOrder(event) {
    event.preventDefault();
    setOrderError("");

    if (!user || !token) {
      setOrderError("Щоб оформити замовлення, спочатку увійдіть в акаунт.");
      return;
    }

    if (!cart.length) {
      setOrderError("Кошик порожній. Додайте хоча б один товар.");
      return;
    }

    const customer = Object.fromEntries(new FormData(event.currentTarget).entries());
    const missingField = ["name", "email", "phone", "address"].find((field) => !String(customer[field] || "").trim());

    if (missingField) {
      setOrderError("Заповніть усі поля доставки.");
      return;
    }

    setIsOrderSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify({ customer, items: cart })
      });
      const data = await response.json();

      if (!response.ok) {
        setOrderError(data.message || "Не вдалося створити замовлення.");
        return;
      }

      setCart([]);
      showMessage(`Замовлення №${data.id} створено.`, "success");
      await loadCatalog();
      await loadOrders();
      await loadRecommendations();
    } catch {
      setOrderError("Сервер замовлень недоступний.");
    } finally {
      setIsOrderSubmitting(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brandMark">TM</span>
          <div>
            <strong>TechMarket</strong>
            <span>Інтернет-магазин техніки</span>
          </div>
        </div>
        <div className="topbarStats">
          <span>{products.length} товарів</span>
          <span>{cartCount} у кошику</span>
          <span>{orders.length} замовлень</span>
        </div>
      </header>

      {message && <div className={`notice ${messageType}`}>{message}</div>}

      <section className="toolbar">
        <div>
          <label htmlFor="search">Пошук</label>
          <input
            id="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Назва, категорія або опис"
          />
        </div>
        <div>
          <label htmlFor="category">Категорія</label>
          <select id="category" value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="layout">
        <div className="catalog">
          {products.length === 0 && (
            <div className="emptyState">
              Товарів не знайдено. Змініть пошук або категорію.
            </div>
          )}

          {products.map((product) => (
            <article className="productCard" key={product.id}>
              <img src={product.image} alt={product.name} />
              <div className="productBody">
                <div className="productHeader">
                  <span className="tag">{product.category}</span>
                  <span className="stock">На складі: {product.stock}</span>
                </div>
                <h2>{product.name}</h2>
                <p>{product.description}</p>
                <div className="productFooter">
                  <div>
                    <strong>{currency.format(product.price)}</strong>
                    <span>Рейтинг {product.rating}</span>
                  </div>
                  <button disabled={product.stock < 1} onClick={() => addToCart(product)}>
                    Додати
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <aside className="sidePanel">
          <section>
            <h2>Акаунт</h2>
            {user ? (
              <div className="account">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
                <button className="secondary" onClick={logout}>
                  Вийти
                </button>
              </div>
            ) : (
              <>
                <div className="tabs">
                  <button className={authMode === "login" ? "active" : ""} onClick={() => setAuthMode("login")}>
                    Вхід
                  </button>
                  <button className={authMode === "register" ? "active" : ""} onClick={() => setAuthMode("register")}>
                    Реєстрація
                  </button>
                </div>
                <form className="form" onSubmit={submitAuth}>
                  {authMode === "register" && <input name="name" placeholder="Ім'я" required />}
                  <input name="email" type="email" placeholder="Email" defaultValue="student11@example.com" required />
                  <input name="password" type="password" placeholder="Пароль" defaultValue="student11" required />
                  {authError && <p className="fieldError">{authError}</p>}
                  <button disabled={isAuthSubmitting}>
                    {isAuthSubmitting ? "Зачекайте..." : authMode === "login" ? "Увійти" : "Створити акаунт"}
                  </button>
                </form>
              </>
            )}
          </section>

          <section>
            <div className="panelTitle">
              <h2>Кошик</h2>
              <span>{cartCount}</span>
            </div>
            {cartDetails.length === 0 ? (
              <p className="muted">Кошик порожній.</p>
            ) : (
              <>
                {cartDetails.map(({ product, quantity }) => (
                  <div className="cartItem" key={product.id}>
                    <span>{product.name}</span>
                    <div>
                      <button onClick={() => changeQuantity(product.id, -1)}>-</button>
                      <b>{quantity}</b>
                      <button onClick={() => changeQuantity(product.id, 1)}>+</button>
                    </div>
                  </div>
                ))}
                <strong className="total">{currency.format(cartTotal)}</strong>
              </>
            )}
          </section>

          <section>
            <h2>Оформлення</h2>
            {!user && (
              <p className="hint errorHint">
                Замовлення можна оформити тільки після входу в акаунт.
              </p>
            )}
            <form className="form" onSubmit={submitOrder} noValidate>
              <input name="name" placeholder="ПІБ" defaultValue={user?.name || ""} required />
              <input name="email" type="email" placeholder="Email" defaultValue={user?.email || ""} required />
              <input name="phone" placeholder="Телефон" required />
              <textarea name="address" placeholder="Адреса доставки" required />
              {orderError && <p className="fieldError">{orderError}</p>}
              <button disabled={isOrderSubmitting}>
                {isOrderSubmitting ? "Створення..." : !cart.length ? "Кошик порожній" : "Створити замовлення"}
              </button>
            </form>
          </section>
        </aside>
      </section>

      <section className="orders">
        <h2>Мої замовлення</h2>
        <div className="orderGrid">
          {user && orders.length === 0 && (
            <div className="emptyState">У вас ще немає замовлень.</div>
          )}
          {!user && (
            <div className="emptyState">Увійдіть в акаунт, щоб переглянути історію замовлень.</div>
          )}
          {orders.map((order) => (
            <article className="orderCard" key={order.id}>
              <div>
                <strong>№{order.id}</strong>
                <span className="tag">{statusNames[order.status] || order.status}</span>
              </div>
              <p>{new Date(order.createdAt).toLocaleString("uk-UA")}</p>
              <p>{order.items.map((item) => `${item.product?.name} x${item.quantity}`).join(", ")}</p>
              <b>{currency.format(order.total)}</b>
            </article>
          ))}
        </div>
      </section>

      {recommendations.length > 0 && (
        <section className="recommendations">
          <h2>Рекомендації на основі покупок</h2>
          <div className="recommendationList">
            {recommendations.map((product) => (
              <button key={product.id} onClick={() => addToCart(product)}>
                <span>
                  <strong>{product.name}</strong>
                  <small>{product.category}</small>
                </span>
                <b>{currency.format(product.price)}</b>
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
