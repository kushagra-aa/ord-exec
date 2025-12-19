import { RoutingError } from "../domain/order/order.errors";
import type { Quote } from "../domain/order/order.types";
import type { Provider } from "../providers/provider.interface";

export interface RoutingResult {
  provider: Provider;
  quote: Quote;
  allQuotes: Quote[];
}

export class DexRouter {
  constructor(private readonly providers: Provider[]) {
    if (providers.length === 0) {
      throw new Error("At least one provider is required");
    }
  }

  async route(input: {
    tokenIn: string;
    tokenOut: string;
    amount: number;
  }): Promise<RoutingResult> {
    const quotes: Quote[] = [];

    for (const provider of this.providers) {
      try {
        const quote = await provider.getQuote(input);
        quotes.push(quote);
      } catch {
        // ? provider failure is tolerated
      }
    }

    if (quotes.length === 0) {
      throw new RoutingError("No providers returned a valid quote");
    }

    // ? Effective price = price + fee impact
    const bestQuote = quotes.reduce((best, current) => {
      const bestCost = best.price * (1 + best.fee);
      const currentCost = current.price * (1 + current.fee);
      return currentCost < bestCost ? current : best;
    });

    const provider = this.providers.find((p) => p.name === bestQuote.provider);

    if (!provider) {
      throw new RoutingError("Selected provider not found");
    }

    return {
      provider,
      quote: bestQuote,
      allQuotes: quotes,
    };
  }
}
