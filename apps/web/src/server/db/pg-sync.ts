import { getNeonSql } from "@/server/db/pg";
import type { DayspaceSnapshot, TaskDTO } from "@/types/dayspace";

/**
 * Lightweight Lakebase Postgres write-through & hydration helpers.
 * Persists every snapshot & task row directly to Neon Postgres so mutations
 * survive restarts and stay live-queryable via Neon Realtime on `dayspace_tasks`.
 */

export async function syncSnapshotToPostgres(
  userId: string,
  snapshot: DayspaceSnapshot
): Promise<void> {
  const sql = getNeonSql();
  if (!sql) return;
  try {
    await sql`
      INSERT INTO dayspace_state (user_id, snapshot, updated_at)
      VALUES (${userId}, ${JSON.stringify(snapshot)}::jsonb, now())
      ON CONFLICT (user_id) DO UPDATE SET snapshot = EXCLUDED.snapshot, updated_at = now()
    `;
  } catch (err) {
    console.error("[neon-db] syncSnapshot failed:", err instanceof Error ? err.message : err);
  }
}

export async function upsertTaskInPostgres(task: TaskDTO): Promise<void> {
  const sql = getNeonSql();
  if (!sql) return;
  try {
    await sql`
      INSERT INTO dayspace_tasks
        (id, user_id, project_id, title, description, status, priority, category, labels, due_date, subtasks, completed_at, created_at, updated_at)
      VALUES (
        ${task.id}, ${task.userId}, ${task.projectId}, ${task.title}, ${task.description ?? null},
        ${task.status}, ${task.priority}, ${task.category}, ${JSON.stringify(task.labels ?? [])}::jsonb,
        ${task.dueDate}, ${JSON.stringify(task.subtasks ?? [])}::jsonb,
        ${task.completedAt}, ${task.createdAt}, ${task.updatedAt}
      )
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        status = EXCLUDED.status,
        priority = EXCLUDED.priority,
        category = EXCLUDED.category,
        labels = EXCLUDED.labels,
        due_date = EXCLUDED.due_date,
        subtasks = EXCLUDED.subtasks,
        completed_at = EXCLUDED.completed_at,
        updated_at = EXCLUDED.updated_at
    `;
  } catch (err) {
    console.error("[neon-db] upsertTask failed:", err instanceof Error ? err.message : err);
  }
}

export async function deleteTaskInPostgres(userId: string, taskId: string): Promise<void> {
  const sql = getNeonSql();
  if (!sql) return;
  try {
    await sql`DELETE FROM dayspace_tasks WHERE id = ${taskId} AND user_id = ${userId}`;
  } catch (err) {
    console.error("[neon-db] deleteTask failed:", err instanceof Error ? err.message : err);
  }
}

export async function loadSnapshotFromPostgres(userId: string): Promise<DayspaceSnapshot | null> {
  const sql = getNeonSql();
  if (!sql) return null;
  try {
    const rows = (await sql`
      SELECT snapshot FROM dayspace_state WHERE user_id = ${userId}
    `) as Array<{ snapshot: DayspaceSnapshot }>;
    return rows[0]?.snapshot ?? null;
  } catch {
    return null;
  }
}
