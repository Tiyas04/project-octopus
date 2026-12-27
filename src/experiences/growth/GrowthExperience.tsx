"use client";

import React, { useState } from "react";
import { Award, Check, Flame, Plus, Target } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";

const TODAY = "2026-12-27";
const WEEK = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"];
const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

export function GrowthExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [habitTitle, setHabitTitle] = useState("");
  const [habitColor, setHabitColor] = useState("#10B981");
  const [goalTitle, setGoalTitle] = useState("");

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-emerald-700">Loading Growth Space...</div>;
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
        description: "Gentle daily ritual",
        colorHex: habitColor,
        frequency: "DAILY",
        targetCount: 1,
      }),
    });
    setHabitTitle("");
    await refresh();
    toast("New habit planted in Growth Space!");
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
        colorHex: "#F59E0B",
        milestones: ["Start first small step", "Halfway reflection", "Celebrate completion"],
      }),
    });
    setGoalTitle("");
    await refresh();
    toast("Goal added with milestones");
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
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-br from-emerald-50 via-[#F8FBF6] to-amber-50/70">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 space-y-8">
        {/* Energetic Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-6 sm:p-8 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                <Award className="h-3.5 w-3.5 text-amber-200" />
                Zero-guilt consistency
              </span>
              <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">Growth Space</h1>
              <p className="mt-1.5 text-sm text-emerald-50 max-w-lg">
                Celebrate small daily check-ins, steady streaks, and meaningful milestones. Missing a day simply means resuming gently tomorrow.
              </p>
            </div>
            <div className="flex gap-4">
              <div className="rounded-2xl bg-white/15 px-5 py-3.5 text-center backdrop-blur-sm">
                <p className="text-3xl font-bold">{totalStreaks}</p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-100">
                  Total Streak Days
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 px-5 py-3.5 text-center backdrop-blur-sm">
                <p className="text-3xl font-bold">{snapshot.goals.length}</p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-100">
                  Active Goals
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Habits Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">Daily Habits</h2>
            <form onSubmit={addHabit} className="flex items-center gap-2">
              <input
                value={habitTitle}
                onChange={(e) => setHabitTitle(e.target.value)}
                placeholder="New habit..."
                className="rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
              <input
                type="color"
                value={habitColor}
                onChange={(e) => setHabitColor(e.target.value)}
                className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent"
                aria-label="Habit color"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {snapshot.habits.map((habit) => {
              const checkedToday = habit.completedDates.includes(TODAY);
              return (
                <div
                  key={habit.id}
                  className="rounded-2xl border border-emerald-900/8 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{habit.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{habit.description}</p>
                    </div>
                    <button
                      onClick={() => toggleHabit(habit.id, TODAY)}
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                        checkedToday
                          ? "text-white shadow-sm scale-105"
                          : "border-2 border-dashed border-slate-300 text-slate-400 hover:border-emerald-400"
                      }`}
                      style={checkedToday ? { backgroundColor: habit.colorHex } : undefined}
                      aria-label={`Check in ${habit.title}`}
                    >
                      <Check className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {WEEK.map((d, idx) => {
                        const done = habit.completedDates.includes(d);
                        return (
                          <button
                            key={d}
                            onClick={() => toggleHabit(habit.id, d)}
                            className="flex h-8 w-8 flex-col items-center justify-center rounded-lg text-[10px] font-bold transition"
                            style={
                              done
                                ? { backgroundColor: habit.colorHex, color: "#FFFFFF" }
                                : { backgroundColor: "#F1F5F9", color: "#64748B" }
                            }
                            title={d}
                          >
                            {DAY_LABELS[idx]}
                          </button>
                        );
                      })}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                      <Flame className="h-3.5 w-3.5" />
                      {habit.streak}d
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Goals & Milestones */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-500" />
              Goals & Milestones
            </h2>
            <form onSubmit={addGoal} className="flex items-center gap-2">
              <input
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Set a new goal..."
                className="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-sm focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-amber-500 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-amber-600"
              >
                Add Goal
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {snapshot.goals.map((goal) => (
              <div
                key={goal.id}
                className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                      {goal.category}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{goal.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{goal.description}</p>
                  </div>
                  <span className="text-lg font-bold text-emerald-700">{goal.progressPct}%</span>
                </div>

                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${goal.progressPct}%`, backgroundColor: goal.colorHex }}
                  />
                </div>

                <div className="space-y-2">
                  {goal.milestones.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => toggleMilestone(goal.id, m.id)}
                      className="flex w-full items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2 text-left text-xs transition hover:bg-emerald-50"
                    >
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border ${
                          m.completed
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {m.completed && <Check className="h-3 w-3" />}
                      </span>
                      <span className={m.completed ? "line-through text-slate-400" : "font-medium text-slate-700"}>
                        {m.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
