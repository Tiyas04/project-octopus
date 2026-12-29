import { connection, NextResponse } from "next/server";
import { invokeNeonFunction } from "@/server/providers/functions";

export async function GET() {
  await connection();
  const result = await invokeNeonFunction("hello");
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
