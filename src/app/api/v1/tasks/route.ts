import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { createTaskRepo, getSnapshotForUser } from "@/server/db/store";
import { createTaskSchema } from "@/schemas/dayspace";

export async function GET() {
  const user = await getSessionUser();
  const snap = getSnapshotForUser(user.id);
  return NextResponse.json({ tasks: snap.tasks, projects: snap.projects });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => null);
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const task = createTaskRepo(user.id, parsed.data);
  return NextResponse.json({ task }, { status: 201 });
}
