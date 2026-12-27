"use client";

import React, { useState } from "react";
import { Bookmark, Clock, Shuffle, Sparkles, Sun } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";

const MOODS = ["Any", "Bored", "Tired", "Restless", "Creative", "Stressed"];
const ENERGIES = ["any", "low", "medium", "high"] as const;

export function ChillExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [mood, setMood] = useState("Bored");
  const [energy, setEnergy] = useState<(typeof ENERGIES)[number]>("low");
  const [maxMin, setMaxMin] = useState(35);
  const [pickedId, setPickedId] = useState<string | null>(null);

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-teal-700">Warming up Chill Zone...</div>;
  }

  const matched = snapshot.chillActivities.filter((a) => {
    const moodOk = mood === "Any" || a.moods.includes(mood);
    const energyOk = energy === "any" || a.energy === energy;
    const timeOk = a.durationMinutes <= maxMin;
    return moodOk && energyOk && timeOk;
  });

  const displayList = matched.length ? matched : snapshot.chillActivities;
  const picked = snapshot.chillActivities.find((a) => a.id === pickedId) ?? displayList[0];

  const randomize = () => {
    const next = displayList[Math.floor(Math.random() * displayList.length)];
    if (next) {
      setPickedId(next.id);
      toast("Picked a fresh low-pressure idea", "info");
    }
  };

  const toggleSave = async (id: string) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "chill_toggle", id }),
    });
    await refresh();
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-br from-[#FFF6F2] via-[#F2FAF6] to-[#F1F4FF]">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 space-y-7">
        {/* Playful pastel hero */}
        <section className="relative overflow-hidden rounded-[32px] border border-teal-900/8 shadow-sm">
          <img
            src="/artwork/chill-botanical.svg"
            alt="Sunlit botanical studio"
            className="h-56 sm:h-64 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/88 via-white/65 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-6 sm:p-10 max-w-xl">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-teal-600/12 px-3 py-1 text-xs font-semibold text-teal-800">
              <Sun className="h-3.5 w-3.5" /> Zero Productivity Pressure
            </span>
            <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
              Chill Zone
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Tell us your mood, available minutes, and energy — we&apos;ll suggest something restorative.
            </p>
          </div>
        </section>

        {/* Mood + Time + Energy Picker */}
        <div className="grid grid-cols-1 gap-5 rounded-3xl border border-slate-900/8 bg-white/85 p-6 backdrop-blur-md md:grid-cols-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Mood</p>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    mood === m ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Energy</p>
            <div className="flex flex-wrap gap-1.5">
              {ENERGIES.map((e) => (
                <button
                  key={e}
                  onClick={() => setEnergy(e)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition ${
                    energy === e ? "bg-rose-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              <span>Time Available</span>
              <span className="font-mono text-teal-700">{maxMin} min</span>
            </div>
            <input
              type="range"
              min={15}
              max={60}
              step={5}
              value={maxMin}
              onChange={(e) => setMaxMin(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
            <button
              onClick={randomize}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Shuffle className="h-3.5 w-3.5" /> Surprise Me
            </button>
          </div>
        </div>

        {/* Highlighted Pick */}
        {picked && (
          <div className="rounded-3xl bg-gradient-to-r from-teal-600 to-emerald-500 p-6 sm:p-8 text-white shadow-lg flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-semibold">
                <Sparkles className="h-3 w-3" /> Recommended Right Now
              </span>
              <h2 className="mt-2.5 text-2xl sm:text-3xl font-bold">{picked.title}</h2>
              <p className="mt-1.5 text-sm text-teal-50">{picked.description}</p>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="rounded-full bg-white/20 px-3.5 py-2">{picked.durationMinutes} min</span>
              <span className="rounded-full bg-white/20 px-3.5 py-2 capitalize">{picked.setting}</span>
            </div>
          </div>
        )}

        {/* Activity Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayList.map((act) => (
            <div
              key={act.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-900/6 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                    {act.category}
                  </span>
                  <button
                    onClick={() => toggleSave(act.id)}
                    aria-label="Save activity"
                    className="text-slate-400 hover:text-amber-500"
                  >
                    <Bookmark className={`h-4 w-4 ${act.saved ? "fill-amber-400 text-amber-400" : ""}`} />
                  </button>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{act.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{act.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {act.durationMinutes}m
                </span>
                <span className="capitalize">
                  {act.energy} energy · {act.setting}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
