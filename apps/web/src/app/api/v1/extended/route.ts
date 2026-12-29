import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import {
  addChillActivityRepo,
  addLearningGoalRepo,
  addLearningResourceRepo,
  addRecipeRepo,
  addTripRepo,
  deleteLearningGoalRepo,
  deleteRecipeRepo,
  logLearningMinutesRepo,
  toggleChillSavedRepo,
  toggleRecipeSavedRepo,
} from "@/server/db/store";
import type { ChillActivityDTO, RecipeDTO } from "@/types/dayspace";

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = (await req.json().catch(() => null)) as {
    kind?: string;
    id?: string;
    minutes?: number;
    trip?: { title: string; destination: string; startDate: string; endDate: string; notes: string };
    learning?: { title: string; topic: string; targetHours: number; notes: string };
    resource?: { title: string; type: string; url: string };
    recipe?: Omit<RecipeDTO, "id">;
    chill?: Omit<ChillActivityDTO, "id" | "saved">;
  } | null;

  if (!body?.kind) {
    return NextResponse.json({ error: "kind is required" }, { status: 400 });
  }

  if (body.kind === "chill_toggle" && body.id) {
    const item = await toggleChillSavedRepo(user, body.id);
    return NextResponse.json({ item });
  }
  if (body.kind === "chill_create" && body.chill?.title) {
    const item = await addChillActivityRepo(user, body.chill);
    return NextResponse.json({ item }, { status: 201 });
  }
  if (body.kind === "recipe_toggle" && body.id) {
    const item = await toggleRecipeSavedRepo(user, body.id);
    return NextResponse.json({ item });
  }
  if (body.kind === "recipe_create" && body.recipe?.title) {
    const item = await addRecipeRepo(user, body.recipe);
    return NextResponse.json({ item }, { status: 201 });
  }
  if (body.kind === "recipe_delete" && body.id) {
    const ok = await deleteRecipeRepo(user, body.id);
    return NextResponse.json({ ok });
  }
  if (body.kind === "learning_log" && body.id && body.minutes) {
    const item = await logLearningMinutesRepo(user, body.id, body.minutes);
    return NextResponse.json({ item });
  }
  if (body.kind === "learning_create" && body.learning?.title) {
    const item = await addLearningGoalRepo(user, body.learning);
    return NextResponse.json({ item }, { status: 201 });
  }
  if (body.kind === "learning_add_resource" && body.id && body.resource?.title && body.resource?.url) {
    const item = await addLearningResourceRepo(user, body.id, body.resource);
    return NextResponse.json({ item });
  }
  if (body.kind === "learning_delete" && body.id) {
    const ok = await deleteLearningGoalRepo(user, body.id);
    return NextResponse.json({ ok });
  }
  if (body.kind === "trip_create" && body.trip) {
    const trip = await addTripRepo(user, body.trip);
    return NextResponse.json({ trip }, { status: 201 });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
