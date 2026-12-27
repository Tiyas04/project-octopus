"use client";

import React from "react";
import { Bookmark, Clock, Users, UtensilsCrossed } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";

export function FoodExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-orange-800">Setting the table...</div>;
  }

  const toggleSave = async (id: string) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "recipe_toggle", id }),
    });
    await refresh();
    toast("Updated recipe collection");
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#FBF4E8]">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 space-y-8">
        <section className="relative overflow-hidden rounded-3xl border border-orange-900/10 shadow-sm">
          <img
            src="/artwork/food-table.svg"
            alt="Warm Mediterranean food table"
            className="h-56 sm:h-72 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#3B2114]/82 via-[#3B2114]/42 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-9 text-amber-50">
            <span className="inline-flex w-fit items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-200">
              <UtensilsCrossed className="h-3.5 w-3.5" /> Recipe Editorial
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-medium">Food & Recipes</h1>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {snapshot.recipes.map((rec) => (
            <article
              key={rec.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-orange-900/10 bg-[#FFFDF8] shadow-xs"
            >
              <img src={rec.imageUrl} alt={rec.title} className="h-44 w-full object-cover" />
              <div className="flex flex-1 flex-col p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-orange-700">
                      {rec.cuisine} · {rec.category}
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-medium text-stone-900">
                      {rec.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => toggleSave(rec.id)}
                    aria-label="Save recipe"
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-orange-50 hover:text-orange-600"
                  >
                    <Bookmark className={`h-4 w-4 ${rec.saved ? "fill-orange-600 text-orange-600" : ""}`} />
                  </button>
                </div>

                <div className="flex gap-4 font-mono text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {rec.prepMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> Serves {rec.servings}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Ingredients
                  </p>
                  <ul className="space-y-1 text-xs text-stone-700 list-disc pl-4">
                    {rec.ingredients.map((ing, i) => (
                      <li key={i}>{ing}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 border-t border-stone-100 pt-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Steps
                  </p>
                  <ol className="space-y-1 text-xs text-stone-600 list-decimal pl-4">
                    {rec.instructions.slice(0, 3).map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
