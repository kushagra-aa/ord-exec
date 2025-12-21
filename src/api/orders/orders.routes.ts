import type { FastifyInstance } from "fastify";

import { testDb } from "../../persistence/__tests__/db.setup";
import { OrderRepository } from "../../persistence/repositories/order.repository";
import { orderQueue } from "../../queue/order.queue";

export function ordersRoutes(fastify: FastifyInstance) {
  const repo = new OrderRepository(testDb);

  fastify.post(
    "/api/orders/execute",
    {
      schema: {
        body: {
          type: "object",
          required: ["tokenIn", "tokenOut", "amount", "slippageTolerance"],
          properties: {
            tokenIn: { type: "string", minLength: 1 },
            tokenOut: { type: "string", minLength: 1 },
            amount: { type: "number", exclusiveMinimum: 0 },
            slippageTolerance: {
              type: "number",
              minimum: 0,
              maximum: 1,
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { tokenIn, tokenOut, amount, slippageTolerance } = request.body as {
        tokenIn: string;
        tokenOut: string;
        amount: number;
        slippageTolerance: number;
      };

      // 1. Create order (pending)
      const order = await repo.createOrder({
        tokenIn,
        tokenOut,
        amount,
        slippageTolerance,
      });

      // 2. Enqueue execution job
      await orderQueue.add(
        "execute",
        { orderId: order.id },
        {
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 1000,
          },
        },
      );

      // 3. Return immediately
      return reply.code(202).send({
        orderId: order.id,
      });
    },
  );
}
