import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createProductRouter } from "./routes/product.routes.js";
import { createProductRepository } from "./repositories/productRepository.js";

export async function createServerApp() {
  const app = express();
  const productRepository = await createProductRepository();

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true
    })
  );
  app.use(express.json());

  function healthHandler(_req, res) {
    res.json({
      ok: true,
      storage: productRepository.storageName,
      alertThresholdDays: env.alertThresholdDays
    });
  }

  app.get("/health", healthHandler);
  app.get("/api/health", healthHandler);
  app.use("/auth", createAuthRouter());
  app.use("/api/auth", createAuthRouter());
  app.use("/products", createProductRouter(productRepository));
  app.use("/api/products", createProductRouter(productRepository));

  app.use((req, res) => {
    res.status(404).json({ message: `Rota nao encontrada: ${req.method} ${req.path}` });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status ?? 500).json({
      message: err.message ?? "Erro interno do servidor"
    });
  });

  return app;
}
