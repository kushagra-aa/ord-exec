import { sql } from "drizzle-orm";

import { testDb } from "./db.setup";

export async function resetDatabase(): Promise<void> {
  await testDb.execute(
    sql`TRUNCATE TABLE order_events, orders RESTART IDENTITY CASCADE`,
  );
}
