import { DOMAIN_EVENTS, eventBus } from "../../events/events.bus";
import { connectionRegistry } from "./connection.registry";

eventBus.on(
  DOMAIN_EVENTS.ORDER_STATE_CHANGED,
  (event: {
    orderId: string;
    from: string;
    to: string;
    metadata?: unknown;
  }) => {
    connectionRegistry.broadcast(event.orderId, {
      type: "order.state.changed",
      payload: event,
    });
  },
);
