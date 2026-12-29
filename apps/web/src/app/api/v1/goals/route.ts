import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { createGoalRepo, getSnapshotForUser } from "@/server/db/store";
import { createGoalSchema } from "@/schemas/dayspace";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ goals: (await getSnapshotForUser(user)).goals });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => null);
  const parsed = createGoalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const goal = await createGoalRepo(user, {
    ...parsed.data,
    targetDate: parsed.data.targetDate ?? null,
  });
  return NextResponse.json({ goal }, { status: 201 });
}
