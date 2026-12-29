"use client";

import React, { useState } from "react";
import { Check, Plus } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";

const TODAY = new Date().toISOString().slice(0, 10);
const WEEK = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  return {
    iso: d.toISOString().slice(0, 10),
    label: new Intl.DateTimeFormat("en-US", { weekday: "narrow" }).format(d),
  };
});

export function GrowthExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [habitTitle, setHabitTitle] = useState("");
  const [habitColor, setHabitColor] = useState("#4E7A45");
  const [goalTitle, setGoalTitle] = useState("");

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} LOADING LOG-04 PUNCH CARD...
      </div>
    );
  }

  const toggleHabit = async (habitId: string, date: string) => {
    await fetch(`/api/v1/habits/${habitId}/check-ins`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date }),
    });
    await refresh();
  };

  const addHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    await fetch("/api/v1/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: habitTitle,
        description: "Daily ritual",
        colorHex: habitColor,
        frequency: "DAILY",
        targetCount: 1,
      }),
    });
    setHabitTitle("");
    await refresh();
    toast("Ritual added to punch card");
  };

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    await fetch("/api/v1/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: goalTitle,
        description: "Tracked milestone goal",
        category: "Personal",
        colorHex: "#FF4F17",
        milestones: ["First deliberate step", "Midpoint review", "Completion"],
      }),
    });
    setGoalTitle("");
    await refresh();
    toast("Goal cartridge inserted");
  };

  const toggleMilestone = async (goalId: string, milestoneId: string) => {
    await fetch(`/api/v1/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ milestoneId }),
    });
    await refresh();
  };

  const totalStreaks = snapshot.habits.reduce((sum, h) => sum + h.streak, 0);

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Header Module with LCD Telemetry */}
      <header className="hw-module p-4 sm:p-5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#4E7A45", color: "#4E7A45" }}
            />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
              LOG-04 // PUNCH CARD &amp; METERS
            </span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Growth Space
          </h1>
          <p className="text-sm text-[#5A5851]">
            Punch the days you show up. No streaks guilt — just honest cumulative rhythm.
          </p>
        </div>

        <div className="lg:col-span-5 hw-lcd p-4 grid grid-cols-2 gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#7DA898]">
              TOTAL PUNCHES
            </p>
            <p className="font-mono text-3xl font-semibold text-[#2CE0A0] tabular-nums">
              {String(totalStreaks).padStart(3, "0")}
            </p>
          </div>
          <div className="border-l border-[#2CE0A0]/20 pl-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#7DA898]">
              ACTIVE GOALS
            </p>
            <p className="font-mono text-3xl font-semibold text-[#F2FBF7] tabular-nums">
              {String(snapshot.goals.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      </header>

      {/* Daily Rituals Punch-Card Bank */}
      <section className="hw-module p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
            {"//"} DAILY RITUALS ({snapshot.habits.length})
          </span>
          <form onSubmit={addHabit} className="flex flex-wrap items-center gap-2">
            <input
              value={habitTitle}
              onChange={(e) => setHabitTitle(e.target.value)}
              placeholder="New ritual..."
              className="hw-well px-3 py-1.5 text-sm text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
            />
            <input
              type="color"
              value={habitColor}
              onChange={(e) => setHabitColor(e.target.value)}
              className="hw-keycap h-8 w-8 cursor-pointer p-1"
              aria-label="Ritual LED color"
            />
            <button
              type="submit"
              className="hw-keycap-orange inline-flex items-center gap-1.5 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em]"
            >
              <Plus className="h-3 w-3" /> Add
            </button>
          </form>
        </div>

        <div className="hw-well p-3 space-y-2.5">
          {snapshot.habits.length === 0 ? (
            <p className="py-10 text-center font-mono text-xs uppercase text-[#7E7B73]">
              {"//"} NO RITUALS LOADED
            </p>
          ) : (
            snapshot.habits.map((habit) => {
              const checkedToday = habit.completedDates.includes(TODAY);
              return (
                <div
                  key={habit.id}
                  className="hw-ticket p-3.5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <button
                      onClick={() => toggleHabit(habit.id, TODAY)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border transition active:translate-y-px"
                      style={
                        checkedToday
                          ? {
                              backgroundColor: habit.colorHex,
                              borderColor: habit.colorHex,
                              color: "#FFFFFF",
                              boxShadow: `0 0 10px ${habit.colorHex}55`,
                            }
                          : {
                              borderColor: "rgba(24,25,27,0.25)",
                              backgroundColor: "#EFECE4",
                            }
                      }
                      aria-label={`Check in ${habit.title}`}
                    >
                      {checkedToday && <Check className="h-4 w-4" />}
                    </button>
                    <div>
                      <h3
                        className="text-base font-bold text-[#18191B]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {habit.title}
                      </h3>
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#5A5851]">
                        {habit.streak}-DAY STREAK
                      </p>
                    </div>
                  </div>

                  {/* Tactile 7-Day Keycap Strip */}
                  <div className="flex items-center gap-1.5">
                    {WEEK.map((d) => {
                      const done = habit.completedDates.includes(d.iso);
                      return (
                        <button
                          key={d.iso}
                          onClick={() => toggleHabit(habit.id, d.iso)}
                          title={d.iso}
                          className="flex h-8 w-8 items-center justify-center rounded-[5px] border font-mono text-[10.5px] font-semibold transition active:translate-y-px"
                          style={
                            done
                              ? {
                                  backgroundColor: habit.colorHex,
                                  borderColor: habit.colorHex,
                                  color: "#FFFFFF",
                                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)",
                                }
                              : {
                                  borderColor: "rgba(24,25,27,0.2)",
                                  backgroundColor: "#EFECE4",
                                  color: "#5A5851",
                                }
                          }
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Goals & Milestone Meters */}
      <section className="hw-module p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
            {"//"} LONG-TERM GOAL METERS ({snapshot.goals.length})
          </span>
          <form onSubmit={addGoal} className="flex items-center gap-2">
            <input
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Set a goal..."
              className="hw-well px-3 py-1.5 text-sm text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
            />
            <button
              type="submit"
              className="hw-keycap-dark px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
            >
              + Goal
            </button>
          </form>
        </div>

        {snapshot.goals.length === 0 ? (
          <div className="hw-well p-10 text-center font-mono text-xs uppercase text-[#7E7B73]">
            {"//"} NO GOAL CARTRIDGES INSERTED
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {snapshot.goals.map((goal) => (
              <div key={goal.id} className="hw-ticket p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#FF4F17]">
                      {goal.category}
                    </p>
                    <h3
                      className="mt-1 text-xl font-bold text-[#18191B]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {goal.title}
                    </h3>
                  </div>
                  <span className="font-mono text-lg font-bold tabular-nums text-[#18191B]">
                    {goal.progressPct}%
                  </span>
                </div>

                {/* Segmented LED Progress Bar */}
                <div className="flex gap-1">
                  {Array.from({ length: 20 }).map((_, idx) => {
                    const active = (idx + 1) * 5 <= goal.progressPct;
                    return (
                      <span
                        key={idx}
                        className="h-2.5 flex-1 rounded-[1.5px] border border-[#18191B]/15"
                        style={{ backgroundColor: active ? goal.colorHex : "#E5E2D9" }}
                      />
                    );
                  })}
                </div>

                <div className="space-y-2 border-t border-dashed border-[#18191B]/18 pt-3">
                  {goal.milestones.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => toggleMilestone(goal.id, m.id)}
                      className="flex w-full items-center gap-2.5 text-left text-xs font-medium text-[#2C2B28] hover:text-[#18191B]"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                          m.completed
                            ? "border-[#18191B] bg-[#18191B] text-[#FAF8F2]"
                            : "border-[#18191B]/30 bg-[#EFECE4]"
                        }`}
                      >
                        {m.completed && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <span className={m.completed ? "line-through text-[#8E8A80]" : ""}>
                        {m.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
