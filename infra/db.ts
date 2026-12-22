import fs from "node:fs/promises";
import path from "node:path";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { env } from "../shared/env.js";

const migrationsDirectory = path.join(process.cwd(), "migrations");
const databaseUrl = new URL(env.DATABASE_URL);
const isNeon = databaseUrl.hostname.endsWith("neon.tech");

export const db = new Pool({
  connectionString: env.DATABASE_URL,
  max: 5,
  ssl: isNeon ? { rejectUnauthorized: false } : undefined,
  connectionTimeoutMillis: 10_000,
  idleTimeoutMillis: 30_000,
});

db.on("error", (error) => {
  console.error("Erro inesperado na conexão PostgreSQL", error.message);
});

async function applyMigrations(client: PoolClient): Promise<number> {
  const entries = await fs.readdir(migrationsDirectory);
  const migrationFiles = entries.filter((name) => /^\d+_.+\.sql$/.test(name)).sort();

  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  let applied = 0;
  for (const name of migrationFiles) {
    const alreadyApplied = await client.query(
      "SELECT 1 FROM schema_migrations WHERE name = $1",
      [name],
    );
    if (alreadyApplied.rowCount) continue;

    const sql = await fs.readFile(path.join(migrationsDirectory, name), "utf8");
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
      await client.query("COMMIT");
      applied += 1;
    } catch (error) {
      await client.query("ROLLBACK");
      throw new Error(`Falha ao executar migration ${name}`, { cause: error });
    }
  }

  return applied;
}

export async function initializeDatabase(): Promise<void> {
  const client = await db.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [7_402_162_026]);
    const applied = await applyMigrations(client);
    console.log(`${applied} migrations PostgreSQL executadas.`);
  } finally {
    try {
      await client.query("SELECT pg_advisory_unlock($1)", [7_402_162_026]);
    } finally {
      client.release();
    }
  }
}

export async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await operation(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export type DbRow = QueryResultRow;

await initializeDatabase();
export default db;
