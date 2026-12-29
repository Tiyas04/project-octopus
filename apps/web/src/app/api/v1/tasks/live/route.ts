import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { isNeonRealtimeConfigured, sealUserTasksQuery } from "@/server/realtime";

export async function POST() {
  const user = await getSessionUser();
  if (!isNeonRealtimeConfigured()) {
    return NextResponse.json({ error: "Neon Realtime not configured" }, { status: 503 });
  }
  const sealed = await sealUserTasksQuery(user.id);
  return NextResponse.json({
    sealedQuery: sealed,
    url: process.env.NEON_REALTIME_URL,
  });
}
