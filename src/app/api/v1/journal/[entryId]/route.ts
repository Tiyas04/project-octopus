import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { deleteJournalRepo } from "@/server/db/store";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ entryId: string }> }
) {
  const user = await getSessionUser();
  const { entryId } = await context.params;
  const ok = await deleteJournalRepo(user, entryId);
  if (!ok) return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
