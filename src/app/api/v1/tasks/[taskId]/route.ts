import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { deleteTaskRepo, updateTaskRepo } from "@/server/db/store";
import { updateTaskSchema } from "@/schemas/dayspace";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ taskId: string }> }
) {
  const user = await getSessionUser();
  const { taskId } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const task = await updateTaskRepo(user, taskId, parsed.data);
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  return NextResponse.json({ task });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ taskId: string }> }
) {
  const user = await getSessionUser();
  const { taskId } = await context.params;
  const removed = await deleteTaskRepo(user, taskId);
  if (!removed) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
