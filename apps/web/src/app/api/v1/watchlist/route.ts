import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { addOrUpdateWatchlistRepo, getSnapshotForUser } from "@/server/db/store";
import type { WatchlistItemDTO } from "@/types/dayspace";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ watchlist: (await getSnapshotForUser(user)).watchlist });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = (await req.json().catch(() => null)) as
    | (Omit<WatchlistItemDTO, "id" | "userId" | "updatedAt"> & { id?: string })
    | null;
  if (!body || !body.title) {
    return NextResponse.json({ error: "Invalid watchlist payload" }, { status: 400 });
  }
  const entry = await addOrUpdateWatchlistRepo(user, body);
  return NextResponse.json({ entry }, { status: 201 });
}
