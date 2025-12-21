import "./api/ws/orders.ws";

import { buildApp } from "./app";
import { env } from "./config/env";
import { createOrderWorker } from "./queue/order.worker";

export async function startServer() {
  const app = buildApp();

  await app.listen({
    port: env.port,
    host: "0.0.0.0",
  });
  createOrderWorker();

  app.log.info(`Server running on port ${env.port}`);
}
