import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { getSnapshotForUser, updatePrivacyRepo } from "@/server/db/store";
import { updatePrivacySchema } from "@/schemas/dayspace";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ privacy: getSnapshotForUser(user.id).privacy });
}

export async function PATCH(req: Request) {
  await getSessionUser();
  const body = await req.json().catch(() => null);
  const parsed = updatePrivacySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const privacy = updatePrivacyRepo(parsed.data);
  return NextResponse.json({ privacy });
}
