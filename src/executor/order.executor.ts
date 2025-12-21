import { ExecutionError } from "../domain/order/order.errors";
import { OrderState } from "../domain/order/order.state";
import { DOMAIN_EVENTS, eventBus } from "../events/events.bus";
import { OrderRepository } from "../persistence/repositories/order.repository";
import { DexRouter } from "../router/dex.router";
import { sleep } from "../utils/sleep";

export class OrderExecutor {
  constructor(
    private readonly repo: OrderRepository,
    private readonly router: DexRouter,
  ) {}

  async execute(orderId: string): Promise<void> {
    let order = await this.repo.getOrderById(orderId);
    if (!order) throw new ExecutionError(`Order ${orderId} not found`);

    /* ROUTING */
    if (order.state === OrderState.Pending) {
      await this.transition(orderId, order.state, OrderState.Routing);
      order = await this.repo.getOrderById(orderId);
    }

    const routingResult = await this.router.route({
      tokenIn: order!.tokenIn,
      tokenOut: order!.tokenOut,
      amount: Number(order!.amount),
    });

    /* BUILDING */
    if (order!.state === OrderState.Routing) {
      await this.transition(orderId, order!.state, OrderState.Building, {
        provider: routingResult.provider.name,
      });
      order = await this.repo.getOrderById(orderId);
    }

    /* SUBMITTED */
    if (order!.state === OrderState.Building) {
      await this.transition(orderId, order!.state, OrderState.Submitted);
      order = await this.repo.getOrderById(orderId);
    }

    /* EXECUTION */
    const result = await routingResult.provider.execute({
      orderId,
      tokenIn: order!.tokenIn,
      tokenOut: order!.tokenOut,
      amount: Number(order!.amount),
      slippageTolerance: Number(order!.slippageTolerance),
    });

    /* CONFIRMED */
    if (order!.state === OrderState.Submitted) {
      await this.transition(
        orderId,
        order!.state,
        OrderState.Confirmed,
        result,
      );
    }
  }

  private async transition(
    orderId: string,
    current: OrderState,
    next: OrderState,
    metadata?: unknown,
  ) {
    await sleep(5000);
    if (current === next) {
      return; // idempotent retry-safe
    }
    await this.repo.updateOrderState({
      orderId,
      from: current,
      to: next,
    });

    await this.repo.appendOrderEvent({
      orderId,
      from: current,
      to: next,
      metadata,
    });

    eventBus.emit(DOMAIN_EVENTS.ORDER_STATE_CHANGED, {
      orderId,
      from: current,
      to: next,
      metadata,
    });
  }
}
