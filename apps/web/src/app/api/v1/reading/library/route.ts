import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { addOrUpdateBookRepo, getSnapshotForUser } from "@/server/db/store";
import type { BookEntryDTO } from "@/types/dayspace";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ books: (await getSnapshotForUser(user)).books });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = (await req.json().catch(() => null)) as
    | (Omit<BookEntryDTO, "id" | "userId" | "updatedAt"> & { id?: string })
    | null;
  if (!body || !body.title) {
    return NextResponse.json({ error: "Invalid book payload" }, { status: 400 });
  }
  const book = await addOrUpdateBookRepo(user, body);
  return NextResponse.json({ book }, { status: 201 });
}
