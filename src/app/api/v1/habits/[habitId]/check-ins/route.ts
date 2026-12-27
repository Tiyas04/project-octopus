import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { toggleHabitCheckInRepo } from "@/server/db/store";

export async function POST(
  req: Request,
  context: { params: Promise<{ habitId: string }> }
) {
  const user = await getSessionUser();
  const { habitId } = await context.params;
  const body = (await req.json().catch(() => ({}))) as { date?: string };
  const dateStr = body.date || new Date().toISOString().slice(0, 10);
  const habit = await toggleHabitCheckInRepo(user, habitId, dateStr);
  if (!habit) return NextResponse.json({ error: "Habit not found" }, { status: 404 });
  return NextResponse.json({ habit });
}
