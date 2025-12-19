import { describe, expect, it } from "vitest";

import { MeteoraMockProvider } from "../meteora.mock";
import { RaydiumMockProvider } from "../raydium.mock";

describe("Mock Providers", () => {
  it("Raydium returns a valid quote", async () => {
    const provider = new RaydiumMockProvider();

    const quote = await provider.getQuote({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 10,
    });

    expect(quote.provider).toBe("raydium");
    expect(quote.price).toBeGreaterThan(0);
    expect(quote.fee).toBeGreaterThan(0);
  });

  it("Meteora returns a valid quote", async () => {
    const provider = new MeteoraMockProvider();

    const quote = await provider.getQuote({
      tokenIn: "SOL",
      tokenOut: "USDC",
      amount: 10,
    });

    expect(quote.provider).toBe("meteora");
    expect(quote.price).toBeGreaterThan(0);
    expect(quote.fee).toBeGreaterThan(0);
  });

  it("providers fail deterministically", async () => {
    const provider = new RaydiumMockProvider();

    // Raydium fails every 5th call
    let errorCount = 0;

    for (let i = 1; i <= 5; i++) {
      try {
        await provider.getQuote({
          tokenIn: "SOL",
          tokenOut: "USDC",
          amount: 1,
        });
      } catch {
        errorCount++;
      }
    }

    expect(errorCount).toBe(1);
  });
});
