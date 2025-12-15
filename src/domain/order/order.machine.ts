import { DomainError } from "./order.errors";
import { OrderState, TERMINAL_STATES } from "./order.state";

/**
 * Defines which state transitions are allowed.
 * Any transition not listed here is invalid.
 */
const ALLOWED_TRANSITIONS: Record<OrderState, ReadonlySet<OrderState>> = {
  [OrderState.Pending]: new Set([OrderState.Routing]),
  [OrderState.Routing]: new Set([OrderState.Building, OrderState.Failed]),
  [OrderState.Building]: new Set([OrderState.Submitted, OrderState.Failed]),
  [OrderState.Submitted]: new Set([OrderState.Confirmed, OrderState.Failed]),
  [OrderState.Confirmed]: new Set(),
  [OrderState.Failed]: new Set(),
};

/**
 * Validates whether a state transition is allowed.
 * Pure function — no side effects.
 */
export function canTransition(from: OrderState, to: OrderState): boolean {
  if (TERMINAL_STATES.has(from)) {
    return false;
  }

  return ALLOWED_TRANSITIONS[from].has(to);
}

/**
 * Enforces a state transition.
 * Throws if the transition is invalid.
 */
export function transitionState(from: OrderState, to: OrderState): OrderState {
  if (!canTransition(from, to)) {
    throw new DomainError(`Invalid state transition: ${from} → ${to}`);
  }

  return to;
}
