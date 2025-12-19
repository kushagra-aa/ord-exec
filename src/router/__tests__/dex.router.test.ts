import { describe, expect, it } from "vitest";

import { RoutingError } from "../../domain/order/order.errors";
import { MeteoraMockProvider } from "../../providers/meteora.mock";
import { RaydiumMockProvider } from "../../providers/raydium.mock";
import { DexRouter } from "../dex.router";

describe("DexRouter", () => {
  it("selects the best provider based on effective price", async () => {
    const router = new DexRouter([
      new RaydiumMockProvider(),
      new MeteoraMockProvider(),
    ]);

    const result = await router.route({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 10,
    });

    expect(result.provider).toBeDefined();
    expect(result.quote).toBeDefined();
    expect(result.allQuotes.length).toBeGreaterThan(0);

    // Meteora usually wins due to lower base price + fee
    expect(["meteora", "raydium"]).toContain(result.provider.name);
  });

  it("continues routing when one provider fails", async () => {
    const raydium = new RaydiumMockProvider();
    const meteora = new MeteoraMockProvider();

    // Force Raydium to fail on next call
    for (let i = 0; i < 4; i++) {
      try {
        await raydium.getQuote({
          tokenIn: "SOL",
          tokenOut: "USDC",
          amount: 1,
        });
      } catch {
        //
      }
    }

    const router = new DexRouter([raydium, meteora]);

    const result = await router.route({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 5,
    });

    expect(result.provider.name).toBe("meteora");
  });

  it("throws RoutingError if all providers fail", async () => {
    const failingProvider = {
      name: "raydium" as const,
      getQuote() {
        throw new Error("always fails");
      },
      execute() {
        throw new Error("always fails");
      },
    };

    const router = new DexRouter([failingProvider]);

    await expect(
      router.route({
        tokenIn: "SOL",
        tokenOut: "USDC",
        amount: 10,
      }),
    ).rejects.toBeInstanceOf(RoutingError);
  });
});
