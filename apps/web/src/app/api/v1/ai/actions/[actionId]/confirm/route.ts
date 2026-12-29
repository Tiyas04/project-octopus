import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { decideAIActionRepo, getSnapshotForUser } from "@/server/db/store";

export async function POST(
  _req: Request,
  context: { params: Promise<{ actionId: string }> }
) {
  const user = await getSessionUser();
  const { actionId } = await context.params;
  const proposal = await decideAIActionRepo(user, actionId, "confirm");
  if (!proposal) return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  return NextResponse.json({ proposal, snapshot: await getSnapshotForUser(user) });
}
