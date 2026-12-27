import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import {
  addTripRepo,
  logLearningMinutesRepo,
  toggleChillSavedRepo,
  toggleRecipeSavedRepo,
} from "@/server/db/store";

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = (await req.json().catch(() => null)) as {
    kind?: string;
    id?: string;
    minutes?: number;
    trip?: { title: string; destination: string; startDate: string; endDate: string; notes: string };
  } | null;

  if (!body?.kind) {
    return NextResponse.json({ error: "kind is required" }, { status: 400 });
  }

  if (body.kind === "chill_toggle" && body.id) {
    const item = await toggleChillSavedRepo(user, body.id);
    return NextResponse.json({ item });
  }
  if (body.kind === "recipe_toggle" && body.id) {
    const item = await toggleRecipeSavedRepo(user, body.id);
    return NextResponse.json({ item });
  }
  if (body.kind === "learning_log" && body.id && body.minutes) {
    const item = await logLearningMinutesRepo(user, body.id, body.minutes);
    return NextResponse.json({ item });
  }
  if (body.kind === "trip_create" && body.trip) {
    const trip = await addTripRepo(user, body.trip);
    return NextResponse.json({ trip }, { status: 201 });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
