import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

export function createAuthRouter() {
  const router = Router();

  router.post("/login", (req, res) => {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ message: "Informe usuario e senha" });
    }

    const { username, password } = parsed.data;
    const isValid = username === env.adminUser && password === env.adminPassword;

    if (!isValid) {
      return res.status(401).json({ message: "Usuario ou senha invalidos" });
    }

    const token = jwt.sign({ username }, env.jwtSecret, { expiresIn: "8h" });

    return res.json({
      token,
      user: { username }
    });
  });

  return router;
}
