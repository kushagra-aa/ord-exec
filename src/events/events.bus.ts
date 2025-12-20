import { EventEmitter } from "events";

export const eventBus = new EventEmitter();

export const DOMAIN_EVENTS = {
  ORDER_STATE_CHANGED: "order.state.changed",
} as const;

export interface OrderStateChangedEvent {
  orderId: string;
  from: string;
  to: string;
  metadata?: unknown;
}
