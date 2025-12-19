import type {
  ExecutionResult,
  ProviderName,
  Quote,
} from "../domain/order/order.types";

export interface Provider {
  readonly name: ProviderName;

  getQuote(input: {
    tokenIn: string;
    tokenOut: string;
    amount: number;
  }): Promise<Quote>;

  execute(input: {
    orderId: string;
    tokenIn: string;
    tokenOut: string;
    amount: number;
    slippageTolerance: number;
  }): Promise<ExecutionResult>;
}
