import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { createHabitRepo, getSnapshotForUser } from "@/server/db/store";
import { createHabitSchema } from "@/schemas/dayspace";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ habits: (await getSnapshotForUser(user)).habits });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => null);
  const parsed = createHabitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const habit = await createHabitRepo(user, parsed.data);
  return NextResponse.json({ habit }, { status: 201 });
}
