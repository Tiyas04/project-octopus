"use client";

import React from "react";
import { BookOpenCheck, Clock, ExternalLink, GraduationCap } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";

export function LearningExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-indigo-700">Loading Learning Studio...</div>;
  }

  const logMinutes = async (goalId: string, minutes: number) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "learning_log", id: goalId, minutes }),
    });
    await refresh();
    toast(`Logged ${minutes} min study session`);
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#F5F6FC]">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 space-y-7">
        <div className="border-b border-indigo-100 pb-5">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-700">
            <GraduationCap className="h-4 w-4" /> Structured Growth
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Learning & Skills
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track topics, bookmarks, study sessions, and personal synthesis notes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {snapshot.learningGoals.map((goal) => (
            <div
              key={goal.id}
              className="rounded-2xl border border-indigo-900/10 bg-white p-6 shadow-xs space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                    {goal.topic}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">{goal.title}</h2>
                </div>
                <span className="font-mono text-lg font-bold text-indigo-700">
                  {goal.progressPct}%
                </span>
              </div>

              <div>
                <div className="flex justify-between font-mono text-xs text-slate-500 mb-1.5">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {goal.loggedHours}h logged
                  </span>
                  <span>Target: {goal.targetHours}h</span>
                </div>
                <div className="h-2 rounded-full bg-indigo-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${goal.progressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => logMinutes(goal.id, 30)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <BookOpenCheck className="h-3.5 w-3.5" /> Log +30m
                </button>
                <button
                  onClick={() => logMinutes(goal.id, 60)}
                  className="rounded-xl border border-indigo-200 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  +60m Session
                </button>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Curated Resources
                </p>
                {goal.resources.map((res, idx) => (
                  <a
                    key={idx}
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                  >
                    <span className="font-medium">{res.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                  </a>
                ))}
              </div>
              <p className="text-xs italic text-slate-500">{goal.notes}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
