import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import {
  addChillActivityRepo,
  addLearningGoalRepo,
  addLearningResourceRepo,
  addRecipeRepo,
  addSavedPlaceRepo,
  addTripItemRepo,
  addTripRepo,
  deleteLearningGoalRepo,
  deleteRecipeRepo,
  deleteSavedPlaceRepo,
  deleteTripItemRepo,
  deleteTripRepo,
  logLearningMinutesRepo,
  toggleChillSavedRepo,
  toggleRecipeSavedRepo,
  toggleSavedPlaceRepo,
  updateRecipeRepo,
  updateTripRepo,
} from "@/server/db/store";
import type { ChillActivityDTO, RecipeDTO, TripDTO, TripItemDTO } from "@/types/dayspace";

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = (await req.json().catch(() => null)) as {
    kind?: string;
    id?: string;
    itemId?: string;
    minutes?: number;
    trip?: { title: string; destination: string; startDate: string; endDate: string; notes: string };
    tripPatch?: Partial<Pick<TripDTO, "title" | "destination" | "startDate" | "endDate" | "notes">>;
    tripItem?: Omit<TripItemDTO, "id">;
    place?: { name: string; country: string; category: string; notes: string; visited?: boolean };
    learning?: { title: string; topic: string; targetHours: number; notes: string };
    resource?: { title: string; type: string; url: string };
    recipe?: Omit<RecipeDTO, "id">;
    recipePatch?: Partial<Omit<RecipeDTO, "id">>;
    chill?: Omit<ChillActivityDTO, "id" | "saved">;
  } | null;

  if (!body?.kind) {
    return NextResponse.json({ error: "kind is required" }, { status: 400 });
  }

  // Chill
  if (body.kind === "chill_toggle" && body.id) {
    const item = await toggleChillSavedRepo(user, body.id);
    return NextResponse.json({ item });
  }
  if (body.kind === "chill_create" && body.chill?.title) {
    const item = await addChillActivityRepo(user, body.chill);
    return NextResponse.json({ item }, { status: 201 });
  }

  // Food / Recipes
  if (body.kind === "recipe_toggle" && body.id) {
    const item = await toggleRecipeSavedRepo(user, body.id);
    return NextResponse.json({ item });
  }
  if (body.kind === "recipe_create" && body.recipe?.title) {
    const item = await addRecipeRepo(user, body.recipe);
    return NextResponse.json({ item }, { status: 201 });
  }
  if (body.kind === "recipe_update" && body.id && body.recipePatch) {
    const item = await updateRecipeRepo(user, body.id, body.recipePatch);
    return NextResponse.json({ item });
  }
  if (body.kind === "recipe_delete" && body.id) {
    const ok = await deleteRecipeRepo(user, body.id);
    return NextResponse.json({ ok });
  }

  // Learning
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

  // Travel / Trips & Pins
  if (body.kind === "trip_create" && body.trip?.title) {
    const trip = await addTripRepo(user, body.trip);
    return NextResponse.json({ trip }, { status: 201 });
  }
  if (body.kind === "trip_update" && body.id && body.tripPatch) {
    const trip = await updateTripRepo(user, body.id, body.tripPatch);
    return NextResponse.json({ trip });
  }
  if (body.kind === "trip_delete" && body.id) {
    const ok = await deleteTripRepo(user, body.id);
    return NextResponse.json({ ok });
  }
  if (body.kind === "trip_add_item" && body.id && body.tripItem?.title) {
    const trip = await addTripItemRepo(user, body.id, body.tripItem);
    return NextResponse.json({ trip }, { status: 201 });
  }
  if (body.kind === "trip_delete_item" && body.id && body.itemId) {
    const trip = await deleteTripItemRepo(user, body.id, body.itemId);
    return NextResponse.json({ trip });
  }
  if (body.kind === "place_create" && body.place?.name) {
    const place = await addSavedPlaceRepo(user, {
      ...body.place,
      visited: Boolean(body.place.visited),
    });
    return NextResponse.json({ place }, { status: 201 });
  }
  if (body.kind === "place_toggle" && body.id) {
    const place = await toggleSavedPlaceRepo(user, body.id);
    return NextResponse.json({ place });
  }
  if (body.kind === "place_delete" && body.id) {
    const ok = await deleteSavedPlaceRepo(user, body.id);
    return NextResponse.json({ ok });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
