import { NextResponse } from "next/server";
import { searchMusic } from "@/server/providers/music";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") ?? "";
  const data = await searchMusic(query);
  return NextResponse.json(data);
}
