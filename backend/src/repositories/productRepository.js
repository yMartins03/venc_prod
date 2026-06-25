import { env } from "../config/env.js";
import { FileProductRepository } from "./productRepository.file.js";
import { PostgresProductRepository } from "./productRepository.postgres.js";

export async function createProductRepository() {
  if (env.databaseUrl) {
    const repository = new PostgresProductRepository();
    await repository.init();
    return repository;
  }

  if (env.nodeEnv === "production") {
    throw new Error("DATABASE_URL e obrigatoria em producao");
  }

  const repository = new FileProductRepository();
  await repository.init();
  return repository;
}
