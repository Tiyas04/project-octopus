import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { toggleMilestoneRepo } from "@/server/db/store";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ goalId: string }> }
) {
  const user = await getSessionUser();
  const { goalId } = await context.params;
  const body = (await req.json().catch(() => ({}))) as { milestoneId?: string };
  if (!body.milestoneId) {
    return NextResponse.json({ error: "milestoneId is required" }, { status: 400 });
  }
  const goal = await toggleMilestoneRepo(user, goalId, body.milestoneId);
  if (!goal) return NextResponse.json({ error: "Goal or milestone not found" }, { status: 404 });
  return NextResponse.json({ goal });
}
