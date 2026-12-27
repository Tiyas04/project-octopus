import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { deleteEventRepo } from "@/server/db/store";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  const { eventId } = await context.params;
  const ok = await deleteEventRepo(user, eventId);
  if (!ok) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
