import websocket from "@fastify/websocket";
import Fastify from "fastify";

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

  app.register(websocket);

  app.get("/health", async () => {
    await new Promise((res) => setTimeout(res, 2000));
    return { status: "ok" };
  });

  return app;
}
