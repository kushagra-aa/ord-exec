import { BaseMockProvider } from "./base.mock";
import type { Provider } from "./provider.interface";

export class RaydiumMockProvider extends BaseMockProvider implements Provider {
  constructor() {
    super("raydium", 100, 0.003, 5);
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
