import Fastify from "fastify";

import { ordersRoutes } from "./api/orders/orders.routes";
import { wsPlugin } from "./api/ws/ws.plugin";

export function buildApp() {
  const app = Fastify({
    logger: {
      level: "info",
      transport: {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "HH:MM:ss Z",
          ignore: "pid,hostname",
          singleLine: false,
        },
      },
    },
  });

  app.register(wsPlugin);
  app.register(ordersRoutes);

  app.get("/health", async () => {
    await new Promise((res) => setTimeout(res, 2000));
    return { status: "ok" };
  });

  return app;
}
