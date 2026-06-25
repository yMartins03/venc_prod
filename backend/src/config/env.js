import "dotenv/config";

const rawCorsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173";

export const env = {
  port: Number(process.env.PORT ?? 3001),
  corsOrigin: rawCorsOrigin === "*" ? "*" : rawCorsOrigin.split(",").map((origin) => origin.trim()),
  adminUser: process.env.ADMIN_USER ?? "admin",
  adminPassword: process.env.ADMIN_PASSWORD ?? "admin123",
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  databaseUrl: process.env.DATABASE_URL,
  databaseSsl: process.env.DATABASE_SSL !== "false",
  alertThresholdDays: Number(process.env.ALERT_THRESHOLD_DAYS ?? 30),
  nodeEnv: process.env.NODE_ENV ?? "development"
};
