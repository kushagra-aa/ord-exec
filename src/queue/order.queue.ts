import { Queue } from "bullmq";

import { env } from "../config/env";

export interface OrderJobPayload {
  orderId: string;
}

export const orderQueue = new Queue<OrderJobPayload>("order-execution", {
  connection: {
    url: env.redisUrl,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000, // 1s → 2s → 4s
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});
