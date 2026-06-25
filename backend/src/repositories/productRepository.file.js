import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dataFile = fileURLToPath(new URL("../../data/products.json", import.meta.url));

export class FileProductRepository {
  storageName = "file";

  async init() {
    await mkdir(dirname(dataFile), { recursive: true });

    try {
      await readFile(dataFile, "utf8");
    } catch {
      await writeFile(dataFile, "[]", "utf8");
    }
  }

  async list() {
    const products = await this.#read();
    return products.sort((a, b) => a.expirationDate.localeCompare(b.expirationDate));
  }

  async create(data) {
    const products = await this.#read();
    const now = new Date().toISOString();
    const product = {
      id: randomUUID(),
      name: data.name.trim(),
      expirationDate: data.expirationDate,
      createdAt: now,
      updatedAt: now
    };

    products.push(product);
    await this.#write(products);
    return product;
  }

  async update(id, data) {
    const products = await this.#read();
    const index = products.findIndex((product) => product.id === id);

    if (index === -1) {
      return null;
    }

    products[index] = {
      ...products[index],
      name: data.name.trim(),
      expirationDate: data.expirationDate,
      updatedAt: new Date().toISOString()
    };

    await this.#write(products);
    return products[index];
  }

  async delete(id) {
    const products = await this.#read();
    const nextProducts = products.filter((product) => product.id !== id);

    if (nextProducts.length === products.length) {
      return false;
    }

    await this.#write(nextProducts);
    return true;
  }

  async #read() {
    const fileContent = await readFile(dataFile, "utf8");
    return JSON.parse(fileContent);
  }

  async #write(products) {
    await writeFile(dataFile, `${JSON.stringify(products, null, 2)}\n`, "utf8");
  }
}
