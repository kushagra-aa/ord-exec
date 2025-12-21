import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";

import { transitionState } from "../../domain/order/order.machine";
import { OrderState } from "../../domain/order/order.state";
import { Order } from "../../domain/order/order.types";
import { DBType } from "../db";
import { orderEvents, orders } from "../schema";

export class OrderRepository {
  db: DBType;

  constructor(db: DBType) {
    this.db = db;
  }

  async createOrder(input: {
    tokenIn: string;
    tokenOut: string;
    amount: number;
    slippageTolerance: number;
  }): Promise<Order> {
    const id = randomUUID();
    const now = new Date();

    const [row] = await this.db
      .insert(orders)
      .values({
        id,
        tokenIn: input.tokenIn,
        tokenOut: input.tokenOut,
        amount: input.amount.toString(),
        slippageTolerance: input.slippageTolerance.toString(),
        state: OrderState.Pending,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return row as unknown as Order;
  }

  async updateOrderState(params: {
    orderId: string;
    from: OrderState;
    to: OrderState;
    failureReason?: string;
  }): Promise<void> {
    const nextState = transitionState(params.from, params.to);

    await this.db
      .update(orders)
      .set({
        state: nextState,
        failureReason: params.failureReason,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, params.orderId));
  }

  async appendOrderEvent(params: {
    orderId: string;
    from: OrderState;
    to: OrderState;
    metadata?: unknown;
  }): Promise<void> {
    await this.db.insert(orderEvents).values({
      id: randomUUID(),
      orderId: params.orderId,
      fromState: params.from,
      toState: params.to,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      createdAt: new Date(),
    });
  }

  async getOrderById(orderId: string): Promise<Order | null> {
    const [row] = await this.db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    return row ? (row as unknown as Order) : null;
  }
  async getOrders(): Promise<Order[] | null> {
    const row = await this.db.select().from(orders);

    return row ? (row as unknown as Order[]) : null;
  }

  async getEventsForOrder(orderId: string) {
    return this.db
      .select()
      .from(orderEvents)
      .where(eq(orderEvents.orderId, orderId));
  }
}
