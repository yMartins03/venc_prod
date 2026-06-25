import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { enrichProduct, normalizeThreshold } from "../utils/productStatus.js";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato YYYY-MM-DD")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }, "Data invalida");

const productSchema = z.object({
  name: z.string().trim().min(2, "Nome do produto e obrigatorio"),
  expirationDate: dateSchema
});

export function createProductRouter(productRepository) {
  const router = Router();

  router.use(requireAuth);

  router.get("/", async (req, res, next) => {
    try {
      const thresholdDays = normalizeThreshold(req.query.thresholdDays, env.alertThresholdDays);
      const products = await productRepository.list();

      res.json({
        products: products.map((product) => enrichProduct(product, thresholdDays)),
        thresholdDays
      });
    } catch (err) {
      next(err);
    }
  });

  router.get("/alerts", async (req, res, next) => {
    try {
      const thresholdDays = normalizeThreshold(req.query.thresholdDays, env.alertThresholdDays);
      const products = await productRepository.list();
      const alerts = products
        .map((product) => enrichProduct(product, thresholdDays))
        .filter((product) => product.status !== "valid");

      res.json({ products: alerts, thresholdDays });
    } catch (err) {
      next(err);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      const parsed = productSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Dados invalidos" });
      }

      const product = await productRepository.create(parsed.data);
      res.status(201).json({ product: enrichProduct(product, env.alertThresholdDays) });
    } catch (err) {
      next(err);
    }
  });

  router.put("/:id", async (req, res, next) => {
    try {
      const parsed = productSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Dados invalidos" });
      }

      const product = await productRepository.update(req.params.id, parsed.data);

      if (!product) {
        return res.status(404).json({ message: "Produto nao encontrado" });
      }

      res.json({ product: enrichProduct(product, env.alertThresholdDays) });
    } catch (err) {
      next(err);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const deleted = await productRepository.delete(req.params.id);

      if (!deleted) {
        return res.status(404).json({ message: "Produto nao encontrado" });
      }

      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
