import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { orders, products, users } from "./data.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databasePath = path.join(__dirname, "database.json");

const seed = { products, users, orders };

export async function readDatabase() {
  try {
    const content = await fs.readFile(databasePath, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }

    await writeDatabase(seed);
    return structuredClone(seed);
  }
}

export async function writeDatabase(data) {
  await fs.writeFile(databasePath, JSON.stringify(data, null, 2), "utf8");
}

export function withoutPassword(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}
