"use client";

import React, { useState } from "react";
import { ExternalLink, Link2, Plus, Trash2 } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";

export function LearningExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [targetHours, setTargetHours] = useState("20");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const [resourceGoalId, setResourceGoalId] = useState<string | null>(null);
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} BOOTING LAB-12 STUDY DOSSIERS...
      </div>
    );
  }

  const createGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/v1/extended", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "learning_create",
          learning: {
            title: title.trim(),
            topic: topic.trim() || "General",
            targetHours: Math.max(1, Number(targetHours) || 20),
            notes: notes.trim(),
          },
        }),
      });
      if (res.ok) {
        setTitle("");
        setTopic("");
        setTargetHours("20");
        setNotes("");
        await refresh();
        toast("Study dossier loaded");
      }
    } finally {
      setSaving(false);
    }
  };

  const logMinutes = async (goalId: string, minutes: number) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "learning_log", id: goalId, minutes }),
    });
    await refresh();
    toast(`Logged +${minutes}m session`);
  };

  const addResource = async (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    if (!resTitle.trim() || !resUrl.trim()) return;
    const normalizedUrl =
      resUrl.startsWith("http://") || resUrl.startsWith("https://")
        ? resUrl.trim()
        : `https://${resUrl.trim()}`;
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "learning_add_resource",
        id: goalId,
        resource: { title: resTitle.trim(), type: "Link", url: normalizedUrl },
      }),
    });
    setResTitle("");
    setResUrl("");
    setResourceGoalId(null);
    await refresh();
    toast("Reference saved");
  };

  const deleteGoal = async (goalId: string) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "learning_delete", id: goalId }),
    });
    await refresh();
    toast("Dossier ejected", "info");
  };

  const totalHours = snapshot.learningGoals.reduce((acc, g) => acc + g.loggedHours, 0);

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Header Module with LCD Readout */}
      <header className="hw-module p-4 sm:p-5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#49509A", color: "#49509A" }}
            />
            <span>LAB-12 // STUDY TIMER &amp; DOSSIERS</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Learning &amp; Skills
          </h1>
          <p className="text-sm text-[#5A5851]">
            Structured study cartridges — punch focused sessions, pin reference links, track cumulative hours.
          </p>
        </div>

        <div className="lg:col-span-5 hw-lcd p-4 grid grid-cols-2 gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#7DA898]">
              ACTIVE LABS
            </p>
            <p className="font-mono text-3xl font-semibold text-[#F2FBF7] tabular-nums">
              {String(snapshot.learningGoals.length).padStart(2, "0")}
            </p>
          </div>
          <div className="border-l border-[#2CE0A0]/20 pl-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#7DA898]">
              HOURS LOGGED
            </p>
            <p className="font-mono text-3xl font-semibold text-[#2CE0A0] tabular-nums">
              {totalHours.toFixed(1)}h
            </p>
          </div>
        </div>
      </header>

      {/* New Dossier Console */}
      <form onSubmit={createGoal} className="hw-module p-4 space-y-3">
        <div className="flex items-center justify-between px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
          <span className="inline-flex items-center gap-1.5">
            <Plus className="h-3.5 w-3.5 text-[#49509A]" /> NEW STUDY CARTRIDGE
          </span>
          <span className="hw-screw" />
        </div>

        <div className="hw-well p-3.5 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Subject (e.g. TypeScript Generics, Japanese N5)"
              className="sm:col-span-6 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
              required
            />
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Discipline (e.g. Coding, Language)"
              className="sm:col-span-4 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
            />
            <input
              type="number"
              min={1}
              max={1000}
              value={targetHours}
              onChange={(e) => setTargetHours(e.target.value)}
              placeholder="Hours"
              className="sm:col-span-2 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 font-mono text-sm tabular-nums focus:outline-none"
              aria-label="Target hours"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional scope or study notes..."
              className="flex-1 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="hw-keycap-orange px-5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] disabled:opacity-40"
            >
              {saving ? "Loading..." : "Insert Dossier"}
            </button>
          </div>
        </div>
      </form>

      {/* Dossiers Grid */}
      <section className="hw-module p-4 sm:p-5">
        <div className="hw-well p-3">
          {snapshot.learningGoals.length === 0 ? (
            <p className="py-12 text-center font-mono text-xs uppercase text-[#7E7B73]">
              {"//"} NO DOSSIERS INSERTED YET
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {snapshot.learningGoals.map((goal, idx) => (
                <article
                  key={goal.id}
                  className="hw-ticket group p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#49509A] tabular-nums">
                          D-{String(idx + 1).padStart(2, "0")} {"//"} {goal.topic}
                        </p>
                        <h2
                          className="text-xl font-bold text-[#18191B] leading-snug"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {goal.title}
                        </h2>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-base font-bold text-[#49509A] tabular-nums">
                          {goal.progressPct}%
                        </span>
                        <button
                          onClick={() => deleteGoal(goal.id)}
                          className="text-[#8E8A80] opacity-0 transition group-hover:opacity-100 hover:text-[#FF4F17]"
                          aria-label="Delete learning goal"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Segmented LED meter */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between font-mono text-[9.5px] uppercase text-[#5A5851] tabular-nums">
                        <span>{goal.loggedHours}h logged</span>
                        <span>Target {goal.targetHours}h</span>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 20 }).map((_, s) => (
                          <span
                            key={s}
                            className="h-2.5 flex-1 rounded-[1.5px] border border-[#18191B]/12"
                            style={{
                              backgroundColor:
                                (s + 1) * 5 <= goal.progressPct ? "#49509A" : "#ECE8DE",
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => logMinutes(goal.id, 30)}
                        className="hw-keycap-dark px-3 py-1.5 font-mono text-[10px] font-semibold uppercase"
                      >
                        +30m
                      </button>
                      <button
                        onClick={() => logMinutes(goal.id, 60)}
                        className="hw-keycap px-3 py-1.5 font-mono text-[10px] font-semibold uppercase"
                      >
                        +60m
                      </button>
                      <button
                        onClick={() =>
                          setResourceGoalId(resourceGoalId === goal.id ? null : goal.id)
                        }
                        className="ml-auto hw-keycap inline-flex items-center gap-1 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase"
                      >
                        <Link2 className="h-3 w-3 text-[#49509A]" /> Link
                      </button>
                    </div>

                    {resourceGoalId === goal.id && (
                      <form
                        onSubmit={(e) => addResource(e, goal.id)}
                        className="hw-well p-2.5 grid grid-cols-1 gap-2 sm:grid-cols-12"
                      >
                        <input
                          value={resTitle}
                          onChange={(e) => setResTitle(e.target.value)}
                          placeholder="Title"
                          className="sm:col-span-4 rounded-[4px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1 text-xs"
                          required
                        />
                        <input
                          value={resUrl}
                          onChange={(e) => setResUrl(e.target.value)}
                          placeholder="https://..."
                          className="sm:col-span-6 rounded-[4px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1 font-mono text-xs"
                          required
                        />
                        <button
                          type="submit"
                          className="sm:col-span-2 hw-keycap-orange py-1 font-mono text-[9.5px] font-bold uppercase"
                        >
                          Save
                        </button>
                      </form>
                    )}
                  </div>

                  {(goal.resources.length > 0 || goal.notes) && (
                    <div className="border-t border-dashed border-[#18191B]/18 pt-3 space-y-2">
                      {goal.resources.map((res, rIdx) => (
                        <a
                          key={rIdx}
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between rounded-[4px] bg-[#EFECE4] px-3 py-1.5 text-xs font-medium text-[#18191B] hover:text-[#49509A]"
                        >
                          <span className="truncate pr-2">{res.title}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                        </a>
                      ))}
                      {goal.notes && (
                        <p className="text-xs italic text-[#5A5851]">{goal.notes}</p>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
