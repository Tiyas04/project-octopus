import { connection, NextResponse } from "next/server";
import { getProviderStatuses, serverEnv } from "@/server/env";
import { pingPostgres } from "@/server/db/pg";

export async function GET() {
  await connection();
  const db = await pingPostgres();
  return NextResponse.json({
    status: db.ok ? "ok" : "degraded",
    app: "DAYSPACE",
    version: "1.0.0",
    runtimeMode: serverEnv.runtimeMode,
    postgres: db,
    branch: process.env.NEON_BRANCH ?? null,
    providers: getProviderStatuses(),
  });
}
