import { NextResponse } from "next/server";
import { searchEntertainment } from "@/server/providers/tmdb";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") ?? "";
  const data = await searchEntertainment(query);
  return NextResponse.json(data);
}
