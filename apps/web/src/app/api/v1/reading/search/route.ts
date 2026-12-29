import { NextResponse } from "next/server";
import { searchBooks } from "@/server/providers/books";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") ?? "";
  const data = await searchBooks(query);
  return NextResponse.json(data);
}
