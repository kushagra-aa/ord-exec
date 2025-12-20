import { QueueEvents } from "bullmq";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { env } from "../../config/env";
import { OrderState } from "../../domain/order/order.state";
import { resetDatabase } from "../../persistence/__tests__/db-reset";
import { OrderRepository } from "../../persistence/repositories/order.repository";
import { AlwaysFailProvider } from "../../providers/__tests__/failing.provider";
import { orderQueue } from "../order.queue";
import { createOrderWorker } from "../order.worker";

describe("Order Worker (integration)", () => {
  const repo = new OrderRepository();
  const queueEvents = new QueueEvents("order-execution", {
    connection: { url: env.redisUrl },
  });

  beforeAll(async () => {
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

  it("marks order as failed after retries are exhausted", async () => {
    const worker = createOrderWorker([new AlwaysFailProvider()]);

    const order = await repo.createOrder({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 10,
      slippageTolerance: 0.01,
    });

    const job = await orderQueue.add("execute", { orderId: order.id });

    try {
      await job.waitUntilFinished(queueEvents);
    } catch {
      // BullMQ throws on job failure — this is expected
    }
    const updated = await repo.getOrderById(order.id);

    expect(updated?.state).toBe(OrderState.Failed);
    expect(updated?.failureReason).toBeDefined();

    await worker.close();
  });
});
