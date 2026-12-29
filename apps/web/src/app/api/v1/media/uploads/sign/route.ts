import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { createCloudinaryUploadSignature } from "@/server/providers/media/cloudinary";

export async function POST() {
  const user = await getSessionUser();
  const result = createCloudinaryUploadSignature(user.id);
  return NextResponse.json(result);
}
