import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { getEnv } from '@/server/lib/env';
import * as schema from '@/server/db/schema';

const globalForDb = globalThis as unknown as {
  pgClient?: ReturnType<typeof postgres>;
};

function getClient() {
  if (!globalForDb.pgClient) {
    globalForDb.pgClient = postgres(getEnv().DATABASE_URL, { max: 10 });
  }
  return globalForDb.pgClient;
}

export function getDb() {
  return drizzle(getClient(), { schema });
}

export type Db = ReturnType<typeof getDb>;
