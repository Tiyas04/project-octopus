"use client";

import React, { useState } from "react";
import { Bookmark, Plus, Shuffle } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";

const MOODS = ["Any", "Bored", "Tired", "Restless", "Creative", "Stressed"];
const ENERGIES = ["any", "low", "medium", "high"] as const;

export function ChillExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [mood, setMood] = useState("Any");
  const [energy, setEnergy] = useState<(typeof ENERGIES)[number]>("any");
  const [maxMin, setMaxMin] = useState(45);
  const [pickedId, setPickedId] = useState<string | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Rest");
  const [durationMinutes, setDurationMinutes] = useState("20");
  const [actEnergy, setActEnergy] = useState<"low" | "medium" | "high">("low");
  const [setting, setSetting] = useState<"indoor" | "outdoor">("indoor");
  const [actMood, setActMood] = useState("Tired");

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} TUNING RDO-10 POCKET UNIT...
      </div>
    );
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
    if (!displayList.length) {
      toast("Add a few activities first to draw a suggestion", "info");
      return;
    }
    const next = displayList[Math.floor(Math.random() * displayList.length)];
    if (next) {
      setPickedId(next.id);
      toast("Tuned a fresh low-pressure idea");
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

  const createActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "chill_create",
        chill: {
          title: title.trim(),
          description: description.trim() || "A gentle personal reset.",
          moods: [actMood],
          durationMinutes: Math.max(5, Number(durationMinutes) || 20),
          energy: actEnergy,
          setting,
          category: category.trim() || "Rest",
        },
      }),
    });
    if (res.ok) {
      setTitle("");
      setDescription("");
      setShowAdd(false);
      await refresh();
      toast("Added to RDO-10 tuner");
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Pocket Tuner Header */}
      <header className="hw-module p-4 sm:p-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#2C8A78", color: "#2C8A78" }}
            />
            <span>RDO-10 // POCKET MOOD TUNER</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Chill Zone
          </h1>
          <p className="text-sm text-[#5A5851] max-w-xl">
            Zero-productivity pocket radio for small resets, quiet rituals, and offline breaks matched to your energy.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              onClick={() => setShowAdd((v) => !v)}
              className="hw-keycap-orange inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
            >
              <Plus className="h-3.5 w-3.5" /> {showAdd ? "Close Form" : "Add Activity"}
            </button>
            <button
              onClick={randomize}
              className="hw-keycap inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#2C8A78]" /> Tune Random
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 hw-well p-3 flex items-center gap-4">
          <img
            src="/artwork/chill-botanical.svg"
            alt="Botanical study plate"
            className="h-24 w-32 rounded-[6px] object-cover border border-[#18191B]/15 shrink-0"
          />
          <div className="hw-speaker flex-1 h-24 rounded-[6px]" />
        </div>
      </header>

      {/* Add Activity Drawer */}
      {showAdd && (
        <form onSubmit={createActivity} className="hw-module p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
            <span>{"//"} NEW RESET PRESET</span>
            <span className="hw-screw" />
          </div>
          <div className="hw-well p-3.5 space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Activity title (e.g. Make iced tea and listen to rain)"
                className="sm:col-span-6 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
                required
              />
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Category"
                className="sm:col-span-3 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
              />
              <input
                type="number"
                min={5}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="sm:col-span-3 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 font-mono text-sm focus:outline-none"
                placeholder="Minutes"
              />
            </div>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short note describing the ritual..."
              className="w-full rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={actMood}
                onChange={(e) => setActMood(e.target.value)}
                className="hw-keycap px-3 py-1.5 font-mono text-[10px] uppercase"
              >
                {MOODS.filter((m) => m !== "Any").map((m) => (
                  <option key={m} value={m}>
                    Mood: {m}
                  </option>
                ))}
              </select>
              <select
                value={actEnergy}
                onChange={(e) => setActEnergy(e.target.value as "low" | "medium" | "high")}
                className="hw-keycap px-3 py-1.5 font-mono text-[10px] uppercase"
              >
                <option value="low">Energy: Low</option>
                <option value="medium">Energy: Med</option>
                <option value="high">Energy: High</option>
              </select>
              <select
                value={setting}
                onChange={(e) => setSetting(e.target.value as "indoor" | "outdoor")}
                className="hw-keycap px-3 py-1.5 font-mono text-[10px] uppercase"
              >
                <option value="indoor">Indoor</option>
                <option value="outdoor">Outdoor</option>
              </select>
              <button
                type="submit"
                className="ml-auto hw-keycap-orange px-5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
              >
                Store Preset
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Hardware Tuning Controls */}
      <section className="hw-module p-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="hw-well p-3.5 space-y-2.5">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
            CH-A // MOOD
          </p>
          <div className="flex flex-wrap gap-1.5">
            {MOODS.map((m) => (
              <button
                key={m}
                onClick={() => setMood(m)}
                className={`px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${
                  mood === m ? "hw-keycap-dark" : "hw-keycap text-[#5A5851]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="hw-well p-3.5 space-y-2.5">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
            CH-B // ENERGY
          </p>
          <div className="flex flex-wrap gap-1.5">
            {ENERGIES.map((e) => (
              <button
                key={e}
                onClick={() => setEnergy(e)}
                className={`px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${
                  energy === e ? "hw-keycap-orange" : "hw-keycap text-[#5A5851]"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="hw-well p-3.5 space-y-2.5 flex flex-col justify-center">
          <div className="flex items-center justify-between font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
            <span>CH-C // TIMER</span>
            <span className="text-[#2C8A78] tabular-nums">{maxMin} MIN</span>
          </div>
          <input
            type="range"
            min={15}
            max={90}
            step={5}
            value={maxMin}
            onChange={(e) => setMaxMin(Number(e.target.value))}
            className="w-full accent-[#2C8A78]"
          />
          <div className="flex justify-between font-mono text-[9px] text-[#7E7B73] tabular-nums">
            <span>15M</span>
            <span>45M</span>
            <span>90M</span>
          </div>
        </div>
      </section>

      {/* Active Tuned Pick — LCD Readout */}
      {picked && (
        <section className="hw-module p-3.5">
          <div className="hw-lcd p-5 sm:p-6 flex flex-wrap items-end justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#2CE0A0]">
                TUNED FREQUENCY // {picked.category.toUpperCase()}
              </p>
              <h2
                className="text-2xl sm:text-4xl font-bold text-[#F2FBF7]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {picked.title}
              </h2>
              <p className="text-sm text-[#95B8AA]">{picked.description}</p>
            </div>
            <div className="flex gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] tabular-nums">
              <span className="border border-[#2CE0A0]/35 px-3 py-1.5 text-[#2CE0A0]">
                {picked.durationMinutes} MIN
              </span>
              <span className="border border-[#2CE0A0]/35 px-3 py-1.5 text-[#F2FBF7]">
                {picked.setting}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Presets Grid */}
      <section className="hw-module p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
          <span>{"//"} PRESET BANK ({displayList.length})</span>
          {matched.length === 0 && snapshot.chillActivities.length > 0 && (
            <span className="text-[#2C8A78]">SHOWING ALL (NO EXACT MATCH)</span>
          )}
        </div>

        <div className="hw-well p-3">
          {displayList.length === 0 ? (
            <p className="py-12 text-center font-mono text-xs uppercase text-[#7E7B73]">
              {"//"} BANK EMPTY — ADD YOUR FIRST RESET ABOVE
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {displayList.map((act, idx) => (
                <article key={act.id} className="hw-ticket p-4 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#2C8A78] tabular-nums">
                        P{String(idx + 1).padStart(2, "0")} {"//"} {act.category}
                      </span>
                      <button
                        onClick={() => toggleSave(act.id)}
                        aria-label="Save activity"
                        className="text-[#7E7B73] hover:text-[#2C8A78]"
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${
                            act.saved ? "fill-[#2C8A78] text-[#2C8A78]" : ""
                          }`}
                        />
                      </button>
                    </div>
                    <h3
                      className="text-lg font-bold text-[#18191B] leading-snug"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {act.title}
                    </h3>
                    <p className="text-xs text-[#5A5851] leading-relaxed">{act.description}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-[#18191B]/18 pt-2.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#5A5851] tabular-nums">
                    <span>{act.durationMinutes} MIN</span>
                    <span>
                      {act.energy} · {act.setting}
                    </span>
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
