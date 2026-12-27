import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { createJournalRepo, getSnapshotForUser } from "@/server/db/store";
import { createJournalSchema } from "@/schemas/dayspace";

export async function GET() {
  const user = await getSessionUser();
  const snap = getSnapshotForUser(user.id);
  return NextResponse.json({ entries: snap.journal, blogPosts: snap.blogPosts });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => null);
  const parsed = createJournalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const entry = createJournalRepo(user.id, parsed.data);
  return NextResponse.json({ entry }, { status: 201 });
}
