import "./../../api/ws/orders.ws";

import { once } from "node:events";
import { afterEach, beforeEach } from "node:test";

/* eslint-disable @typescript-eslint/no-base-to-string */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";

import { buildApp } from "../../app";
import { OrderState } from "../../domain/order/order.state";
import { DOMAIN_EVENTS, eventBus } from "../../events/events.bus";
import { testDb } from "../../persistence/__tests__/db.setup";
import { resetDatabase } from "../../persistence/__tests__/db-reset";
import { OrderRepository } from "../../persistence/repositories/order.repository";

interface MessageType {
  type: string;
  payload: {
    id: string;
    to: OrderState;
  };
}

describe("Order WebSocket streaming", () => {
  const app = buildApp();
  const repo = new OrderRepository(testDb);
  let address: string;

  beforeAll(() => {
    const addr = app.server.address();
    const port = typeof addr === "object" && addr ? addr.port : 0;

    address = `ws://127.0.0.1:${port}`;
  });

  beforeEach(async () => {
    await resetDatabase();
    await app.listen({ port: 0 });
  });

  afterAll(async () => {
    await app.close();
  });
  afterEach(async () => {
    await app.close();
  });

  it("sends order snapshot on connect", async () => {
    const order = await repo.createOrder({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 10,
      slippageTolerance: 0.01,
    });

    const ws = new WebSocket(`${address}/ws/orders/${order.id}`);

    const message = await new Promise<MessageType>((resolve) => {
      ws.on("message", (data) => {
        resolve(JSON.parse(data.toString()) as MessageType);
      });
    });

    expect(message.type).toBe("order.snapshot");
    expect(message.payload.id).toBe(order.id);

    ws.close();
  });

  it("streams order state changes", async () => {
    const order = await repo.createOrder({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 10,
      slippageTolerance: 0.01,
    });

    const ws = new WebSocket(`${address}/ws/orders/${order.id}`);

    await once(ws, "open");

    // ignore snapshot
    await once(ws, "message");

    eventBus.emit(DOMAIN_EVENTS.ORDER_STATE_CHANGED, {
      orderId: order.id,
      from: OrderState.Pending,
      to: OrderState.Routing,
    });

    const msg = JSON.parse(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      (await once(ws, "message"))[0].toString(),
    ) as MessageType;

    expect(msg.type).toBe("order.state.changed");

    ws.close();
  });
});
