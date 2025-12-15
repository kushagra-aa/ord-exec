import websocket from "@fastify/websocket";
import Fastify from "fastify";

export function buildApp() {
  const app = Fastify({
    logger: true,
  });

  app.register(websocket);

  app.get("/health", async () => {
    await new Promise((res) => res(""));
    return { status: "ok" };
  });

  return app;
}
