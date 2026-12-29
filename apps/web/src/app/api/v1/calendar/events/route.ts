import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { createEventRepo, getSnapshotForUser } from "@/server/db/store";
import { createEventSchema } from "@/schemas/dayspace";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ events: (await getSnapshotForUser(user)).events });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => null);
  const parsed = createEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const event = await createEventRepo(user, parsed.data);
  return NextResponse.json({ event }, { status: 201 });
}
