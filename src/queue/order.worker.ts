import { type Job, Worker } from "bullmq";

import { env } from "../config/env";
import { OrderState } from "../domain/order/order.state";
import { OrderExecutor } from "../executor/order.executor";
import { OrderRepository } from "../persistence/repositories/order.repository";
import { MeteoraMockProvider } from "../providers/meteora.mock";
import type { Provider } from "../providers/provider.interface";
import { RaydiumMockProvider } from "../providers/raydium.mock";
import { DexRouter } from "../router/dex.router";
import type { OrderJobPayload } from "./order.queue";

export function createOrderWorker(
  providers: Provider[] = [
    new RaydiumMockProvider(),
    new MeteoraMockProvider(),
  ],
) {
  const repo = new OrderRepository();
  const router = new DexRouter(providers);
  const executor = new OrderExecutor(repo, router);

  return new Worker<OrderJobPayload>(
    "order-execution",
    async (job: Job<OrderJobPayload>) => {
      try {
        await executor.execute(job.data.orderId);
      } catch (err) {
        const order = await repo.getOrderById(job.data.orderId);

        if (
          order &&
          job.attemptsMade >= (job.opts.attempts ?? 1) - 1 &&
          order.state !== OrderState.Failed
        ) {
          await repo.updateOrderState({
            orderId: order.id,
            from: order.state,
            to: OrderState.Failed,
            failureReason: err instanceof Error ? err.message : "Unknown error",
          });

          await repo.appendOrderEvent({
            orderId: order.id,
            from: order.state,
            to: OrderState.Failed,
            metadata: { error: err },
          });
        }

        throw err; // allow BullMQ retries
      }
    },
    {
      connection: { url: env.redisUrl },
      concurrency: 10,
    },
  );
}
