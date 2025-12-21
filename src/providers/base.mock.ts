import { randomUUID } from "crypto";

import type {
  ExecutionResult,
  ProviderName,
  Quote,
} from "../domain/order/order.types";
import { sleep } from "../utils/sleep";

export abstract class BaseMockProvider {
  protected failureCounter = 0;

  constructor(
    public readonly name: ProviderName,
    private readonly basePrice: number,
    private readonly fee: number,
    private readonly failEveryN: number, // deterministic failure
  ) {}

  protected async simulateQuote(amount: number): Promise<Quote> {
    await sleep(2000 + Math.random() * 3000); // 200–500ms

    this.failureCounter++;
    if (this.failureCounter % this.failEveryN === 0) {
      throw new Error(`${this.name} quote failure`);
    }

    const variance = 0.98 + Math.random() * 0.05;

    return {
      provider: this.name,
      price: this.basePrice * variance,
      fee: this.fee,
      receivedAt: new Date(),
    };
  }

  protected async simulateExecution(
    executedPrice: number,
  ): Promise<ExecutionResult> {
    await sleep(2000 + Math.random() * 1000); // 2–3s

    this.failureCounter++;
    if (this.failureCounter % this.failEveryN === 0) {
      throw new Error(`${this.name} execution failure`);
    }

    return {
      executionId: randomUUID(),
      provider: this.name,
      executedPrice,
      executedAt: new Date(),
    };
  }
}
