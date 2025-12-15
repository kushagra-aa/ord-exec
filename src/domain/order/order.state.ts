/**
 * Represents the lifecycle state of an order.
 * An order can be in exactly one state at any time.
 */
export enum OrderState {
  Pending = "pending",
  Routing = "routing",
  Building = "building",
  Submitted = "submitted",
  Confirmed = "confirmed",
  Failed = "failed",
}

/**
 * Terminal states cannot transition further.
 */
export const TERMINAL_STATES: ReadonlySet<OrderState> = new Set([
  OrderState.Confirmed,
  OrderState.Failed,
]);
