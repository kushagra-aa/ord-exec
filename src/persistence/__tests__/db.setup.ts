import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";

import { env } from "../../config/env";

const config: PoolConfig = {
  connectionString: env.databaseUrl,
};

export const testPool = new Pool(config);
export const testDb = drizzle(testPool);
