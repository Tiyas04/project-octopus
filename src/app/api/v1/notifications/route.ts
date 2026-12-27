import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { getSnapshotForUser, markAllNotificationsReadRepo } from "@/server/db/store";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ notifications: getSnapshotForUser(user.id).notifications });
}

export async function POST() {
  await getSessionUser();
  markAllNotificationsReadRepo();
  return NextResponse.json({ ok: true });
}
