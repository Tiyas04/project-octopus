/**
 * DAYSPACE — Neon Lakebase Postgres Schema Bootstrap
 * Uses `@neondatabase/serverless` HTTP transport over HTTPS (443) with
 * `DATABASE_URL_UNPOOLED` so schema setup works reliably even when outbound TCP 5432
 * is filtered on local networks. Leaves RLS off on `dayspace_tasks` for Neon Realtime.
 */
import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";

function loadEnvFiles() {
  const candidates = [
    path.join(process.cwd(), ".env.local"),
    path.join(process.cwd(), ".env"),
    path.join(process.cwd(), "apps", "web", ".env.local"),
    path.join(process.cwd(), "apps", "web", ".env"),
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

loadEnvFiles();

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) {
  console.error("Missing DATABASE_URL_UNPOOLED / DATABASE_URL");
  process.exit(1);
}

const sql = neon(connectionString);

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS dayspace_tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      project_id TEXT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'TODO',
      priority TEXT NOT NULL DEFAULT 'MEDIUM',
      category TEXT NOT NULL DEFAULT 'Personal',
      labels JSONB NOT NULL DEFAULT '[]'::jsonb,
      due_date TEXT,
      subtasks JSONB NOT NULL DEFAULT '[]'::jsonb,
      completed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_dayspace_tasks_user_status ON dayspace_tasks (user_id, status)`;
  await sql`
    CREATE TABLE IF NOT EXISTS dayspace_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      location TEXT,
      category TEXT NOT NULL DEFAULT 'Focus',
      color_hex TEXT NOT NULL DEFAULT '#0F766E',
      is_all_day BOOLEAN NOT NULL DEFAULT false,
      start_at TIMESTAMPTZ NOT NULL,
      end_at TIMESTAMPTZ NOT NULL,
      calendar_date TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_dayspace_events_user_date ON dayspace_events (user_id, calendar_date)`;
  await sql`
    CREATE TABLE IF NOT EXISTS dayspace_state (
      user_id TEXT PRIMARY KEY,
      snapshot JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  const rows = await sql`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name LIKE 'dayspace_%'
    ORDER BY table_name
  `;
  console.log("SCHEMA_READY:", rows.map((r) => r.table_name).join(", "));
}

main().catch((err) => {
  console.error("SCHEMA_ERROR:", err?.message || err);
  process.exit(1);
});
