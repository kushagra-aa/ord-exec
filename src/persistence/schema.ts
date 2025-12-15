import { relations } from "drizzle-orm";
import {
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { OrderState } from "../domain/order/order.state";

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey(),

  tokenIn: varchar("token_in", { length: 64 }).notNull(),
  tokenOut: varchar("token_out", { length: 64 }).notNull(),
  amount: numeric("amount", { precision: 20, scale: 8 }).notNull(),

  slippageTolerance: numeric("slippage_tolerance", {
    precision: 5,
    scale: 4,
  }).notNull(),

  state: varchar("state", { length: 32 }).$type<OrderState>().notNull(),

  selectedProvider: varchar("selected_provider", { length: 32 }),

  executionId: varchar("execution_id", { length: 128 }),
  executedPrice: numeric("executed_price", {
    precision: 20,
    scale: 8,
  }),

  failureReason: text("failure_reason"),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const orderEvents = pgTable("order_events", {
  id: uuid("id").primaryKey(),

  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),

  fromState: varchar("from_state", { length: 32 })
    .$type<OrderState>()
    .notNull(),

  toState: varchar("to_state", { length: 32 }).$type<OrderState>().notNull(),

  metadata: text("metadata"),

  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const ordersRelations = relations(orders, ({ many }) => ({
  events: many(orderEvents),
}));

export const orderEventsRelations = relations(orderEvents, ({ one }) => ({
  order: one(orders, {
    fields: [orderEvents.orderId],
    references: [orders.id],
  }),
}));
