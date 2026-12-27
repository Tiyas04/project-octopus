import { connection, NextResponse } from "next/server";
import { DEMO_USER, getSessionUser } from "@/server/auth/session";
import { getSnapshotForUser, setHydratedSnapshot } from "@/server/db/store";
import { loadSnapshotFromPostgres } from "@/server/db/pg-sync";
import { getProviderStatuses } from "@/server/env";

declare global {
  var __dayspaceHydrated: boolean | undefined;
}

export async function GET() {
  await connection();
  const user = await getSessionUser();
  if (!globalThis.__dayspaceHydrated) {
    const persisted = await loadSnapshotFromPostgres(DEMO_USER.id);
    if (persisted) setHydratedSnapshot(persisted);
    globalThis.__dayspaceHydrated = true;
  }
  const snapshot = getSnapshotForUser(user.id);
  return NextResponse.json({
    user,
    providers: getProviderStatuses(),
    snapshot,
  });
}
