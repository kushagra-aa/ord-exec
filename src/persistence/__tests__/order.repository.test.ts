import { beforeEach, describe, expect, it } from "vitest";

import { OrderState } from "../../domain/order/order.state";
import { OrderRepository } from "../repositories/order.repository";
import { testDb } from "./db.setup";
import { resetDatabase } from "./db-reset";

describe("OrderRepository (integration)", () => {
  const repo = new OrderRepository(testDb);

  beforeEach(async () => {
    await resetDatabase();
  });

  it("creates an order in pending state", async () => {
    const order = await repo.createOrder({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 10,
      slippageTolerance: 0.01,
    });

    expect(order.id).toBeDefined();
    expect(order.state).toBe(OrderState.Pending);
    expect(order.tokenIn).toBe("SOL");
  });

  it("updates order state correctly", async () => {
    const order = await repo.createOrder({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 5,
      slippageTolerance: 0.02,
    });

    await repo.updateOrderState({
      orderId: order.id,
      from: OrderState.Pending,
      to: OrderState.Routing,
    });

    const updated = await repo.getOrderById(order.id);

    expect(updated?.state).toBe(OrderState.Routing);
  });

  it("appends an order event", async () => {
    const order = await repo.createOrder({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 2,
      slippageTolerance: 0.01,
    });

    await repo.appendOrderEvent({
      orderId: order.id,
      from: OrderState.Pending,
      to: OrderState.Routing,
      metadata: { reason: "initial routing" },
    });

    const events = await repo.getEventsForOrder(order.id);

    expect(events.length).toBe(1);
    expect(events[0]!.fromState).toBe(OrderState.Pending);
    expect(events[0]!.toState).toBe(OrderState.Routing);
  });

  it("returns null for unknown order", async () => {
    const result = await repo.getOrderById(
      "00000000-0000-0000-0000-000000000000",
    );
    expect(result).toBeNull();
  });
});
