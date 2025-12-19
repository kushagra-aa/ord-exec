import { BaseMockProvider } from "./base.mock";
import type { Provider } from "./provider.interface";

export class MeteoraMockProvider extends BaseMockProvider implements Provider {
  constructor() {
    super("meteora", 98, 0.002, 7);
  }

  async getQuote(input: { tokenIn: string; tokenOut: string; amount: number }) {
    return this.simulateQuote(input.amount);
  }

  async execute(input: {
    orderId: string;
    tokenIn: string;
    tokenOut: string;
    amount: number;
    slippageTolerance: number;
  }) {
    const quote = await this.simulateQuote(input.amount);
    return this.simulateExecution(quote.price);
  }
}
