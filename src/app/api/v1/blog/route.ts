import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { createBlogPostRepo, getSnapshotForUser } from "@/server/db/store";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ blogPosts: (await getSnapshotForUser(user)).blogPosts });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = (await req.json().catch(() => null)) as {
    title?: string;
    content?: string;
    category?: string;
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  } | null;
  if (!body?.title || !body.content) {
    return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
  }
  const post = await createBlogPostRepo(user, {
    title: body.title,
    content: body.content,
    category: body.category ?? "Essays",
    status: body.status ?? "DRAFT",
  });
  return NextResponse.json({ post }, { status: 201 });
}
