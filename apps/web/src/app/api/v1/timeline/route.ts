import { connection, NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { getSnapshotForUser } from "@/server/db/store";

export async function GET() {
  await connection();
  const user = await getSessionUser();
  const snap = await getSnapshotForUser(user);
  return NextResponse.json({ activities: snap.activities });
}
