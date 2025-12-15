import type { OrderState } from "./order.state";

/**
 * Supported external providers (DEXs in assignment terms).
 * This is domain vocabulary, not an implementation detail.
 */
export type ProviderName = "raydium" | "meteora";

/**
 * A price quote returned by a provider.
 */
export interface Quote {
  provider: ProviderName;
  price: number;
  fee: number;
  receivedAt: Date;
}

/**
 * Result of a successful execution.
 */
export interface ExecutionResult {
  executionId: string; // txHash equivalent
  provider: ProviderName;
  executedPrice: number;
  executedAt: Date;
}

/**
 * Core Order entity.
 * Represents intent + current execution state.
 */
export interface Order {
  id: string;

  // Request parameters
  tokenIn: string;
  tokenOut: string;
  amount: number;
  slippageTolerance: number;

  // Execution state
  state: OrderState;
  selectedProvider?: ProviderName;

  // Outcomes
  executionResult?: ExecutionResult;
  failureReason?: string;

  createdAt: Date;
  updatedAt: Date;
}

/**
 * Provider contract.
 * External systems must conform to this interface.
 */
export interface Provider {
  name: ProviderName;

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
