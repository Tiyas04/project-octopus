import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { getSnapshotForUser, updateProfileRepo } from "@/server/db/store";
import { updateProfileSchema } from "@/schemas/dayspace";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ profile: (await getSnapshotForUser(user)).profile });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  const body = await req.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const profile = await updateProfileRepo(user, parsed.data);
  return NextResponse.json({ profile });
}
