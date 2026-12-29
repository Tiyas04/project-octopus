import { connection, NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { getSnapshotForUser } from "@/server/db/store";
import { getProviderStatuses } from "@/server/env";

export async function GET() {
  await connection();
  const user = await getSessionUser();
  const snapshot = await getSnapshotForUser(user);
  return NextResponse.json({
    user,
    providers: getProviderStatuses(),
    snapshot,
  });
}
