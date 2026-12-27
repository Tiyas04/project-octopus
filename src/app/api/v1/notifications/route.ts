import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { getSnapshotForUser, markAllNotificationsReadRepo } from "@/server/db/store";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ notifications: (await getSnapshotForUser(user)).notifications });
}

export async function POST() {
  const user = await getSessionUser();
  await markAllNotificationsReadRepo(user);
  return NextResponse.json({ ok: true });
}
