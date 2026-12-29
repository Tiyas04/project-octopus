import { NextResponse } from "next/server";
import type { RecipeDTO } from "@/types/dayspace";

interface MealDBMeal {
  idMeal: string;
  strMeal: string;
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  strMealThumb?: string;
  [key: string]: string | null | undefined;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = (searchParams.get("q") ?? "").trim();

  if (!query) {
    return NextResponse.json({ mode: "live", results: [] });
  }

  try {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) {
      return NextResponse.json({ mode: "live", results: [] });
    }
    const data = (await res.json()) as { meals?: MealDBMeal[] | null };
    const results: RecipeDTO[] = (data.meals ?? []).slice(0, 9).map((m) => {
      const ingredients: string[] = [];
      for (let i = 1; i <= 20; i++) {
        const ing = m[`strIngredient${i}`]?.trim();
        const measure = m[`strMeasure${i}`]?.trim();
        if (ing) ingredients.push(measure ? `${measure} ${ing}` : ing);
      }
      const instructions = (m.strInstructions ?? "")
        .split(/\r?\n+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 4);

      return {
        id: `meal_${m.idMeal}`,
        title: m.strMeal,
        category: m.strCategory || "Main",
        cuisine: m.strArea || "International",
        prepMinutes: 30,
        servings: 2,
        imageUrl: m.strMealThumb || "/artwork/food-table.svg",
        ingredients: ingredients.slice(0, 12),
        instructions: instructions.length ? instructions.slice(0, 6) : ["Follow preparation notes."],
        saved: false,
        collection: "Saved from Discovery",
      };
    });

    return NextResponse.json({ mode: "live", results });
  } catch {
    return NextResponse.json({ mode: "live", results: [] });
  }
}
