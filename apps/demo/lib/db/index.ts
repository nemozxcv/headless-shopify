import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

const globalForDatabase = globalThis as typeof globalThis & {
  __visosPgPool?: Pool;
};

const connectionString = process.env.DATABASE_URL;

export const isDatabaseConfigured = Boolean(connectionString);

export const pool = connectionString
  ? (globalForDatabase.__visosPgPool ??= new Pool({
      connectionString,
      max: Number(process.env.DATABASE_POOL_MAX || 10),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      application_name: "shopify-visual-os",
    }))
  : null;

export const db = pool ? drizzle(pool, { schema }) : null;

export type Database = NonNullable<typeof db>;
