import { createServerApp } from "../src/app.js";

const appPromise = createServerApp();

export default async function handler(req, res) {
  const app = await appPromise;
  return app(req, res);
}
