import type { ExecutionResult, Quote } from "../../domain/order/order.types";
import type { Provider } from "../provider.interface";

export class AlwaysFailProvider implements Provider {
  readonly name = "raydium" as const;

  getQuote(): Promise<Quote> {
    throw new Error("Forced quote failure");
  }

  execute(): Promise<ExecutionResult> {
    throw new Error("Forced execution failure");
  }
}
