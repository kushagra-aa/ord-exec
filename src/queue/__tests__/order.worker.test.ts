import { QueueEvents } from "bullmq";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { env } from "../../config/env";
import { OrderState } from "../../domain/order/order.state";
import { testDb } from "../../persistence/__tests__/db.setup";
import { resetDatabase } from "../../persistence/__tests__/db-reset";
import { OrderRepository } from "../../persistence/repositories/order.repository";
import { orderQueue } from "../order.queue";
import { createOrderWorker } from "../order.worker";

describe("Order Worker (integration)", () => {
  const repo = new OrderRepository(testDb);
  const queueEvents = new QueueEvents("order-execution", {
    connection: { url: env.redisUrl },
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await orderQueue.close();
  });

  it("processes an order successfully", async () => {
    const worker = createOrderWorker();
    const order = await repo.createOrder({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 10,
      slippageTolerance: 0.01,
    });

    const job = await orderQueue.add("execute", { orderId: order.id });

    await job.waitUntilFinished(queueEvents);

    const updated = await repo.getOrderById(order.id);

    expect(updated?.state).toBe(OrderState.Confirmed);

    await worker.close();
  });
});
