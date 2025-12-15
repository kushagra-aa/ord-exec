import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";

import { env } from "../config/env";

const poolConfig: PoolConfig = {
  connectionString: env.databaseUrl,
};

export const pool = new Pool(poolConfig);

export const db = drizzle(pool);

export type DBType = typeof db;
