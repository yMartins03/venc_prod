import { randomUUID } from "node:crypto";
import pg from "pg";
import { env } from "../config/env.js";

const createProductsTableSql = `
  CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    expiration_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_products_expiration_date
    ON products (expiration_date);
`;

function toProduct(row) {
  return {
    id: row.id,
    name: row.name,
    expirationDate:
      typeof row.expiration_date === "string"
        ? row.expiration_date
        : row.expiration_date.toISOString().slice(0, 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export class PostgresProductRepository {
  storageName = "postgres";

  constructor() {
    this.pool = new pg.Pool({
      connectionString: env.databaseUrl,
      ssl: env.databaseSsl ? { rejectUnauthorized: false } : false
    });
  }

  async init() {
    await this.pool.query(createProductsTableSql);
  }

  async list() {
    const result = await this.pool.query(`
      SELECT id, name, expiration_date, created_at, updated_at
      FROM products
      ORDER BY expiration_date ASC, name ASC
    `);

    return result.rows.map(toProduct);
  }

  async create(data) {
    const result = await this.pool.query(
      `
        INSERT INTO products (id, name, expiration_date)
        VALUES ($1, $2, $3)
        RETURNING id, name, expiration_date, created_at, updated_at
      `,
      [randomUUID(), data.name.trim(), data.expirationDate]
    );

    return toProduct(result.rows[0]);
  }

  async update(id, data) {
    const result = await this.pool.query(
      `
        UPDATE products
        SET name = $2,
            expiration_date = $3,
            updated_at = NOW()
        WHERE id = $1
        RETURNING id, name, expiration_date, created_at, updated_at
      `,
      [id, data.name.trim(), data.expirationDate]
    );

    return result.rows[0] ? toProduct(result.rows[0]) : null;
  }

  async delete(id) {
    const result = await this.pool.query("DELETE FROM products WHERE id = $1", [id]);
    return result.rowCount > 0;
  }
}
