import { NextResponse } from "next/server";
import { searchMusic } from "@/server/providers/music";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") ?? "";
  const rawProvider = searchParams.get("provider");
  const provider = rawProvider === "spotify" ? "spotify" : "jamendo";
  const data = await searchMusic(query, provider);
  return NextResponse.json(data);
}
