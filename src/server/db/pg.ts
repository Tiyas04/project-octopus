import { neon } from "@neondatabase/serverless";

/**
 * Lakebase Postgres (Neon) runtime client.
 * Uses `@neondatabase/serverless` HTTP transport over pooled `DATABASE_URL`
 * (port 443 HTTPS) so serverless deployments and firewalled local dev networks
 * connect instantaneously without idle TCP pool issues.
 */

export function getDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL || undefined;
}

export function getUnpooledDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL_UNPOOLED || process.env.DIRECT_URL || undefined;
}

export function getDatabaseName(): string {
  const raw = process.env.DATABASE_URL;
  if (!raw) return "neondb";
  try {
    const parsed = new URL(raw);
    const name = parsed.pathname.replace(/^\//, "");
    return name || "neondb";
  } catch {
    return "neondb";
  }
}

export function getNeonSql() {
  const connectionString = getDatabaseUrl();
  if (!connectionString) return null;
  return neon(connectionString);
}

export async function pingPostgres(): Promise<{
  ok: boolean;
  database: string;
  serverTime?: string;
  error?: string;
}> {
  const sql = getNeonSql();
  if (!sql) return { ok: false, database: getDatabaseName(), error: "DATABASE_URL not configured" };
  try {
    const rows = (await sql`SELECT now() AS now, current_database() AS db`) as Array<{
      now: string | Date;
      db: string;
    }>;
    const nowVal = rows[0]?.now;
    return {
      ok: true,
      database: rows[0]?.db ?? getDatabaseName(),
      serverTime: nowVal instanceof Date ? nowVal.toISOString() : String(nowVal ?? ""),
    };
  } catch (err) {
    return {
      ok: false,
      database: getDatabaseName(),
      error: err instanceof Error ? err.message : "Database ping failed",
    };
  }
}
