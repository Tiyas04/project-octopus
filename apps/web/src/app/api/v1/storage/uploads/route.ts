import { NextResponse } from "next/server";
import {
  deleteObject,
  getPresignedDownloadUrl,
  isNeonStorageConfigured,
  listObjects,
  uploadObject,
} from "@/server/providers/storage/neon-storage";
import { getSessionUser } from "@/server/auth/session";

export async function GET(req: Request) {
  await getSessionUser();
  if (!isNeonStorageConfigured()) {
    return NextResponse.json({ mode: "demo", objects: [] });
  }
  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key");
  if (key) {
    const url = await getPresignedDownloadUrl(key);
    return NextResponse.json({ key, url });
  }
  const prefix = searchParams.get("prefix") ?? "";
  const objects = await listObjects(prefix);
  return NextResponse.json({ mode: "live", bucket: "uploads", objects });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!isNeonStorageConfigured()) {
    return NextResponse.json({ error: "Neon Object Storage not configured" }, { status: 503 });
  }
  const body = (await req.json().catch(() => null)) as {
    key?: string;
    content?: string;
    contentType?: string;
  } | null;
  if (!body?.key || typeof body.content !== "string") {
    return NextResponse.json({ error: "key and content are required" }, { status: 400 });
  }
  const safeKey = body.key.startsWith(`${user.id}/`) ? body.key : `${user.id}/${body.key}`;
  const uploaded = await uploadObject({
    key: safeKey,
    body: body.content,
    contentType: body.contentType ?? "text/plain",
  });
  const url = await getPresignedDownloadUrl(safeKey);
  return NextResponse.json({ ...uploaded, url }, { status: 201 });
}

export async function DELETE(req: Request) {
  await getSessionUser();
  if (!isNeonStorageConfigured()) {
    return NextResponse.json({ error: "Neon Object Storage not configured" }, { status: 503 });
  }
  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key");
  if (!key) return NextResponse.json({ error: "key is required" }, { status: 400 });
  await deleteObject(key);
  return NextResponse.json({ ok: true, key });
}
