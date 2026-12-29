"use client";

import React, { useState } from "react";
import { Bookmark, Plus, Search, Trash2 } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import type { RecipeDTO } from "@/types/dayspace";

const QUICK_SEARCHES = ["Pasta", "Curry", "Ramen", "Salad", "Pancake"];

export function FoodExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<RecipeDTO[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [category, setCategory] = useState("Dinner");
  const [prepMinutes, setPrepMinutes] = useState("25");
  const [servings, setServings] = useState("2");
  const [ingredientsText, setIngredientsText] = useState("");
  const [stepsText, setStepsText] = useState("");

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} PREHEATING KTC-13 KITCHEN UNIT...
      </div>
    );
  }

  const runSearch = async (term: string) => {
    const q = term.trim();
    if (!q) return;
    setQuery(q);
    setSearching(true);
    setHasSearched(true);
    try {
      const res = await fetch(`/api/v1/food/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = (await res.json()) as { results: RecipeDTO[] };
        setResults(data.results);
      }
    } finally {
      setSearching(false);
    }
  };

  const saveDiscoveredRecipe = async (rec: RecipeDTO) => {
    const { id: _ignore, ...rest } = rec;
    void _ignore;
    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "recipe_create",
        recipe: { ...rest, saved: true },
      }),
    });
    if (res.ok) {
      await refresh();
      toast(`Filed "${rec.title}" in KTC-13`);
    }
  };

  const createOwnRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ingredients = ingredientsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const instructions = stepsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "recipe_create",
        recipe: {
          title: title.trim(),
          cuisine: cuisine.trim() || "Home Kitchen",
          category: category.trim() || "Meal",
          prepMinutes: Math.max(1, Number(prepMinutes) || 20),
          servings: Math.max(1, Number(servings) || 2),
          imageUrl: "/artwork/food-table.svg",
          ingredients: ingredients.length ? ingredients : ["Add your ingredients"],
          instructions: instructions.length ? instructions : ["Add your cooking steps"],
          saved: true,
          collection: "Personal Recipes",
        },
      }),
    });
    if (res.ok) {
      setTitle("");
      setCuisine("");
      setIngredientsText("");
      setStepsText("");
      setShowAdd(false);
      await refresh();
      toast("Recipe card printed");
    }
  };

  const toggleSave = async (id: string) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "recipe_toggle", id }),
    });
    await refresh();
    toast("Updated recipe box");
  };

  const deleteRecipe = async (id: string) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "recipe_delete", id }),
    });
    await refresh();
    toast("Recipe discarded", "info");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Header Module */}
      <header className="hw-module p-4 sm:p-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#D95124", color: "#D95124" }}
            />
            <span>KTC-13 // RECIPE CARD BOX · THEMEALDB</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Food &amp; Recipes
          </h1>
          <p className="text-sm text-[#5A5851] max-w-lg">
            Search live dishes from TheMealDB or print your own recipe index cards straight into your Neon kitchen box.
          </p>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="hw-keycap-orange inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
          >
            <Plus className="h-3.5 w-3.5" /> {showAdd ? "Close Sheet" : "Write Recipe"}
          </button>
        </div>

        <div className="lg:col-span-5 hw-well p-2">
          <img
            src="/artwork/food-table.svg"
            alt="Mediterranean table study"
            className="h-32 w-full rounded-[6px] object-cover border border-[#18191B]/12"
          />
        </div>
      </header>

      {/* Search Console */}
      <section className="hw-module p-4 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch(query);
          }}
          className="flex flex-wrap items-center gap-2.5"
        >
          <div className="hw-well flex-1 min-w-[220px] flex items-center gap-2.5 px-3 py-2">
            <Search className="h-4 w-4 text-[#D95124] shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search TheMealDB (pasta, curry, ramen, salad)..."
              className="w-full bg-transparent text-sm text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="hw-keycap-orange px-5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] disabled:opacity-50"
          >
            {searching ? "Tuning..." : "Search"}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5A5851] mr-1">
            Presets:
          </span>
          {QUICK_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => void runSearch(term)}
              className="hw-keycap px-2.5 py-1 font-mono text-[10px] font-semibold uppercase"
            >
              {term}
            </button>
          ))}
        </div>
      </section>

      {/* Custom Recipe Printer */}
      {showAdd && (
        <form onSubmit={createOwnRecipe} className="hw-module p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
            <span>{"//"} NEW RECIPE INDEX CARD</span>
            <span className="hw-screw" />
          </div>
          <div className="hw-well p-3.5 space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Recipe title"
                className="sm:col-span-5 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
                required
              />
              <input
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                placeholder="Cuisine"
                className="sm:col-span-3 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
              />
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Course"
                className="sm:col-span-2 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
              />
              <div className="sm:col-span-2 flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={prepMinutes}
                  onChange={(e) => setPrepMinutes(e.target.value)}
                  className="w-1/2 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2 py-2 font-mono text-xs"
                  title="Prep minutes"
                />
                <input
                  type="number"
                  min={1}
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  className="w-1/2 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2 py-2 font-mono text-xs"
                  title="Servings"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <textarea
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
                rows={4}
                placeholder="Ingredients (one per line)..."
                className="rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] p-3 text-sm focus:outline-none"
              />
              <textarea
                value={stepsText}
                onChange={(e) => setStepsText(e.target.value)}
                rows={4}
                placeholder="Method steps (one per line)..."
                className="rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] p-3 text-sm focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="hw-keycap px-4 py-1.5 font-mono text-[10px] font-semibold uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="hw-keycap-orange px-5 py-1.5 font-mono text-[10px] font-bold uppercase"
              >
                Print Card
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search Matches */}
      {results.length > 0 && (
        <section className="hw-module p-4 sm:p-5 space-y-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D95124] px-1">
            {"//"} THEMEALDB MATCHES ({results.length})
          </p>
          <div className="hw-well p-3 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {results.map((rec) => (
              <article key={rec.id} className="hw-ticket overflow-hidden flex flex-col">
                <img src={rec.imageUrl} alt={rec.title} className="h-44 w-full object-cover" />
                <div className="p-4 flex flex-1 flex-col justify-between gap-3">
                  <div>
                    <p className="font-mono text-[9.5px] font-semibold uppercase text-[#D95124]">
                      {rec.cuisine} · {rec.category}
                    </p>
                    <h3
                      className="mt-1 text-lg font-bold text-[#18191B]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {rec.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#5A5851]">
                      {rec.ingredients.slice(0, 4).join(", ")}
                      {rec.ingredients.length > 4 ? "…" : ""}
                    </p>
                  </div>
                  <button
                    onClick={() => saveDiscoveredRecipe(rec)}
                    className="hw-keycap-orange inline-flex items-center justify-center gap-1.5 py-2 font-mono text-[10px] font-bold uppercase"
                  >
                    <Bookmark className="h-3 w-3" /> Save Card
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {hasSearched && !searching && results.length === 0 && (
        <p className="hw-well p-6 text-center font-mono text-xs text-[#5A5851]">
          {"//"} NO MEALS FOUND FOR &ldquo;{query.toUpperCase()}&rdquo;
        </p>
      )}

      {/* Saved Recipe Box */}
      <section className="hw-module p-4 sm:p-5 space-y-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851] px-1">
          {"//"} SAVED RECIPE BOX ({snapshot.recipes.length})
        </p>
        <div className="hw-well p-3">
          {snapshot.recipes.length === 0 ? (
            <p className="py-12 text-center font-mono text-xs uppercase text-[#7E7B73]">
              {"//"} BOX EMPTY — SEARCH OR WRITE A RECIPE ABOVE
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {snapshot.recipes.map((rec, idx) => (
                <article key={rec.id} className="hw-ticket group overflow-hidden flex flex-col">
                  <img src={rec.imageUrl} alt={rec.title} className="h-44 w-full object-cover" />
                  <div className="p-4 flex flex-1 flex-col space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[9.5px] font-semibold uppercase text-[#D95124] tabular-nums">
                          C-{String(idx + 1).padStart(2, "0")} {"//"} {rec.cuisine} · {rec.category}
                        </p>
                        <h3
                          className="mt-1 text-lg font-bold text-[#18191B]"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {rec.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleSave(rec.id)}
                          aria-label="Toggle favorite recipe"
                          className="p-1 text-[#7E7B73] hover:text-[#D95124]"
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${
                              rec.saved ? "fill-[#D95124] text-[#D95124]" : ""
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => deleteRecipe(rec.id)}
                          aria-label="Delete recipe"
                          className="p-1 text-[#8E8A80] opacity-0 transition group-hover:opacity-100 hover:text-[#FF4F17]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-4 border-y border-dashed border-[#18191B]/18 py-1.5 font-mono text-[9.5px] uppercase text-[#5A5851] tabular-nums">
                      <span>{rec.prepMinutes} MIN</span>
                      <span>SERVES {rec.servings}</span>
                    </div>

                    <ul className="space-y-1 text-xs text-[#2C2B28] list-disc pl-4">
                      {rec.ingredients.slice(0, 6).map((ing, i) => (
                        <li key={i}>{ing}</li>
                      ))}
                    </ul>

                    <ol className="space-y-1 text-xs text-[#5A5851] list-decimal pl-4 border-t border-dashed border-[#18191B]/15 pt-2.5 mt-auto">
                      {rec.instructions.slice(0, 3).map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
