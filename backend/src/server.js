import "dotenv/config";
import { env } from "./config/env.js";
import { createServerApp } from "./app.js";

const app = await createServerApp();

app.listen(env.port, () => {
  console.log(`VencProd API running on http://localhost:${env.port}`);
});
