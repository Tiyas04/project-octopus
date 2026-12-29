import { createRealtime, rawSql } from "@neon/realtime/server";
import { getDatabaseName } from "@/server/db/pg";

/**
 * Neon Realtime server helper
 * Seals read-only, deterministic SQL queries with `NEON_REALTIME_SECRET`.
 * Note: Per `neon-realtime` skill, tables subscribed via Realtime must have
 * a primary key and must keep RLS disabled (authorization lives in the sealed query).
 */

export function isNeonRealtimeConfigured(): boolean {
  return Boolean(process.env.NEON_REALTIME_URL && process.env.NEON_REALTIME_SECRET);
}

export function getRealtimeInstance() {
  const secret = process.env.NEON_REALTIME_SECRET;
  if (!secret) return null;
  return createRealtime({
    secret,
    db: getDatabaseName(),
  });
}

export async function sealUserTasksQuery(userId: string) {
  const realtime = getRealtimeInstance();
  if (!realtime) {
    throw new Error("Neon Realtime is not configured");
  }
  const query = rawSql<{
    id: string;
    user_id: string;
    title: string;
    status: string;
    priority: string;
    category: string;
    due_date: string | null;
    updated_at: string;
  }>(
    `SELECT id, user_id, title, status, priority, category, due_date, updated_at
     FROM dayspace_tasks
     WHERE user_id = $1
     ORDER BY updated_at DESC`,
    [userId]
  );
  return realtime.seal({ query });
}
