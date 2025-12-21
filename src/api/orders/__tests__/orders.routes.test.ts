import supertest from "supertest";
import { afterAll, beforeAll, describe, it } from "vitest";

import { buildApp } from "../../../app";
import { resetDatabase } from "../../../persistence/__tests__/db-reset";
import { orderQueue } from "../../../queue/order.queue";

describe("POST /api/orders/execute", () => {
  const app = buildApp();
  const request = supertest(app.server);

  beforeAll(async () => {
    await resetDatabase();
    await app.ready();
  });

  afterAll(async () => {
    await orderQueue.drain();
    await orderQueue.close();
    await app.close();
  });

  it("rejects invalid input", async () => {
    await request
      .post("/api/orders/execute")
      .send({
        tokenIn: "",
        tokenOut: "USDC",
        amount: -5,
        slippageTolerance: 2,
      })
      .expect(400);
  });
});
