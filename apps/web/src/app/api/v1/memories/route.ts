import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { addPhotoRepo, getSnapshotForUser, togglePhotoFavoriteRepo } from "@/server/db/store";

export async function GET() {
  const user = await getSessionUser();
  const snap = await getSnapshotForUser(user);
  return NextResponse.json({ photos: snap.photos, albums: snap.albums });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = (await req.json().catch(() => null)) as {
    title?: string;
    caption?: string;
    locationName?: string;
    imageUrl?: string;
    tags?: string[];
  } | null;
  if (!body?.title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  const photo = await addPhotoRepo(user, {
    title: body.title,
    caption: body.caption ?? "",
    locationName: body.locationName ?? "Personal Archive",
    imageUrl: body.imageUrl ?? "/artwork/memory-coastal.svg",
    tags: body.tags ?? [],
  });
  return NextResponse.json({ photo }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  const body = (await req.json().catch(() => null)) as { photoId?: string } | null;
  if (!body?.photoId) {
    return NextResponse.json({ error: "photoId required" }, { status: 400 });
  }
  const photo = await togglePhotoFavoriteRepo(user, body.photoId);
  if (!photo) return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  return NextResponse.json({ photo });
}
