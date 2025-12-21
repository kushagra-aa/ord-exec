import websocket from "@fastify/websocket";
import { FastifyPluginAsync } from "fastify";
import fastifyPlugin from "fastify-plugin";

import { testDb } from "../../persistence/__tests__/db.setup";
import { OrderRepository } from "../../persistence/repositories/order.repository";
import { connectionRegistry } from "./connection.registry";

const wsPluginImpl: FastifyPluginAsync = async (fastify): Promise<void> => {
  await fastify.register(websocket);

  fastify.get(
    "/ws/orders/:orderId",
    { websocket: true },
    async (socket, request) => {
      const { orderId } = request.params as { orderId: string };
      const repo = new OrderRepository(testDb);

      connectionRegistry.add(orderId, socket);

      // Best-effort snapshot
      const order = await repo.getOrderById(orderId);
      if (order) {
        socket.send(
          JSON.stringify({
            type: "order.snapshot",
            payload: order,
          }),
        );
      }

      socket.on("close", () => {
        connectionRegistry.remove(orderId, socket);
      });
    },
  );
  return;
};

export const wsPlugin = fastifyPlugin(wsPluginImpl);
