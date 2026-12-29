"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Disc3,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { WORLD_BY_ID } from "@/design-system/worlds";
import { formatShortDate, formatTimeRange } from "@/lib/utils";

const QUOTES = [
  { text: "How we spend our days is how we spend our lives.", author: "Annie Dillard" },
  { text: "Attention is the rarest form of generosity.", author: "Simone Weil" },
  { text: "Less, but better.", author: "Dieter Rams" },
  { text: "Give every mode of your day its own instrument.", author: "DAYSPACE" },
];

export function HomeExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [quickTask, setQuickTask] = useState("");
  const [saving, setSaving] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [clock, setClock] = useState<{ time: string; date: string; greeting: string }>({
    time: "--:--",
    date: "BOOTING",
    greeting: "STAND BY",
  });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const hour = now.getHours();
      const greeting =
        hour < 12 ? "GOOD MORNING" : hour < 17 ? "GOOD AFTERNOON" : "GOOD EVENING";
      const time = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(now);
      const date = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
        .format(now)
        .toUpperCase();
      setClock({ time, date, greeting });
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-4">
        <div className="hw-module h-44 animate-pulse opacity-60" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="hw-module h-56 animate-pulse opacity-50" />
          <div className="hw-module-dark h-56 animate-pulse opacity-50" />
          <div className="hw-module h-56 animate-pulse opacity-50" />
        </div>
      </div>
    );
  }

  const openTasks = snapshot.tasks.filter(
    (t) => t.status !== "COMPLETED" && t.status !== "CANCELLED"
  );
  const doneHabits = snapshot.habits.filter((h) => h.completedDates.length > 0).length;
  const activeBook = snapshot.books.find((b) => b.status === "CURRENTLY_READING");
  const watchingNow =
    snapshot.watchlist.find((w) => w.status === "WATCHING") ?? snapshot.watchlist[0];
  const latestJournal = snapshot.journal[0];
  const nextEvent = snapshot.events[0];
  const quote = QUOTES[quoteIdx % QUOTES.length];

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTask.trim();
    if (!title) return;
    setSaving(true);
    try {
      const res = await fetch("/api/v1/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          priority: "MEDIUM",
          category: "Focus",
          dueDate: new Date().toISOString().slice(0, 10),
        }),
      });
      if (res.ok) {
        setQuickTask("");
        await refresh();
        toast("Ticket printed to TKT-03");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (taskId: string, done: boolean) => {
    await fetch(`/api/v1/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: done ? "TODO" : "COMPLETED" }),
    });
    await refresh();
    toast(done ? "Ticket reopened" : "Ticket punched complete");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* =======================================================
          ROW 1: MASTER OLED CONSOLE + THERMAL TICKET PRINTER
         ======================================================= */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Master OLED Bezel */}
        <div className="lg:col-span-8 hw-module p-3.5 sm:p-4 flex flex-col justify-between gap-3 relative">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <span className="hw-screw" />
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
                DAYSPACE // MK-IV PERSONAL OS
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5A5851]">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#2CE0A0", color: "#2CE0A0" }}
              />
              <span>ONLINE</span>
              <span className="hw-screw ml-1" />
            </div>
          </div>

          <div className="hw-lcd p-4 sm:p-6 grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-7 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#2CE0A0]">
                {clock.greeting} {"//"} {clock.date}
              </p>
              <h1
                className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#F2FBF7] leading-none"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {snapshot.profile.displayName}
                <span className="text-[#FF4F17]">.</span>
              </h1>
              <p className="font-mono text-[10px] text-[#7DA898] pt-1">
                TZ: {snapshot.profile.timezone} · 14 MODULES LOADED
              </p>
            </div>

            <div className="sm:col-span-5 flex flex-col sm:items-end justify-between gap-4">
              <div className="font-mono text-4xl sm:text-5xl font-medium tracking-[-0.04em] text-[#2CE0A0] tabular-nums leading-none">
                {clock.time}
              </div>

              {/* 4 Segmented LCD Readouts */}
              <div className="grid grid-cols-4 gap-2 w-full sm:w-auto">
                {[
                  { code: "TKT", val: openTasks.length, href: "/tasks" },
                  { code: "CAL", val: snapshot.events.length, href: "/planner" },
                  { code: "LOG", val: doneHabits, href: "/growth" },
                  { code: "FOL", val: snapshot.journal.length, href: "/journal" },
                ].map((m) => (
                  <Link
                    key={m.code}
                    href={m.href}
                    className="border border-[#2CE0A0]/25 bg-[#2CE0A0]/6 px-2.5 py-1.5 text-center transition hover:border-[#2CE0A0] hover:bg-[#2CE0A0]/15"
                  >
                    <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#7DA898]">
                      {m.code}
                    </p>
                    <p className="font-mono text-base font-semibold text-[#F2FBF7] tabular-nums">
                      {String(m.val).padStart(2, "0")}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Thermal Ticket Printer — Quick Capture */}
        <form
          onSubmit={handleQuickAdd}
          className="lg:col-span-4 hw-module p-3.5 sm:p-4 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <span className="hw-screw" />
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
                PRN-00 // QUICK TICKET
              </span>
            </div>
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#FF4F17", color: "#FF4F17" }}
            />
          </div>

          <div className="hw-well p-3 flex-1 flex flex-col justify-between gap-3">
            <div className="hw-ticket p-3">
              <div className="flex items-center justify-between border-b border-dashed border-[#18191B]/25 pb-1.5 mb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#5A5851]">
                <span>NEW TASK SLIP</span>
                <span>TODAY</span>
              </div>
              <input
                value={quickTask}
                onChange={(e) => setQuickTask(e.target.value)}
                placeholder="Type an action to punch..."
                className="w-full bg-transparent text-sm font-medium text-[#18191B] placeholder:text-[#8E8A80] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !quickTask.trim()}
              className="hw-keycap-orange w-full inline-flex items-center justify-center gap-2 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" />
              {saving ? "PRINTING..." : "PRINT TICKET"}
            </button>
          </div>
        </form>
      </section>

      {/* =======================================================
          ROW 2: SPATIAL MODULAR RACK — INTERACTIVE WORLD OBJECTS
         ======================================================= */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12">
        {/* TKT-03 — Live Perforated Tasks Unit (5 cols) */}
        <div className="md:col-span-6 lg:col-span-5 hw-module p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Link href="/tasks" className="group flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: WORLD_BY_ID.tasks.accent, color: WORLD_BY_ID.tasks.accent }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5851] group-hover:text-[#18191B]">
                TKT-03 // TASKS &amp; TICKETS
              </span>
            </Link>
            <Link
              href="/tasks"
              className="hw-keycap px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] inline-flex items-center gap-1"
            >
              Open <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="hw-well p-2.5 space-y-2 flex-1 min-h-[176px]">
            {openTasks.length === 0 ? (
              <div className="hw-ticket p-4 text-center space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5851]">
                  {"//"} TRAY EMPTY
                </p>
                <p className="text-xs text-[#6B675E]">
                  Print a ticket above to queue work.
                </p>
              </div>
            ) : (
              openTasks.slice(0, 3).map((task) => {
                const done = task.status === "COMPLETED";
                return (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task.id, done)}
                    className="hw-ticket w-full p-2.5 text-left flex items-center gap-3 transition hover:-translate-y-px"
                  >
                    <span
                      className={`h-4 w-4 shrink-0 flex items-center justify-center rounded-[3px] border transition ${
                        done
                          ? "border-[#18191B] bg-[#18191B] text-[#FAF8F2]"
                          : "border-[#18191B]/35 bg-[#EFECE4]"
                      }`}
                    >
                      {done && <Check className="h-3 w-3" />}
                    </span>
                    <span className="flex-1 truncate text-xs font-semibold text-[#18191B]">
                      {task.title}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-[3px] bg-[#EAE6DC] text-[#5A5851]">
                      {task.priority}
                    </span>
                  </button>
                );
              })
            )}
          </div>
          {openTasks.length > 3 && (
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#5A5851] text-right">
              +{openTasks.length - 3} more tickets inside tray
            </p>
          )}
        </div>

        {/* TAP-08 — Graphite Audio Deck Cartridge (4 cols) */}
        <Link
          href="/music"
          className="md:col-span-3 lg:col-span-4 hw-module-dark p-4 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#FF7B29", color: "#FF7B29" }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A9890]">
                TAP-08 // AUDIO DECK
              </span>
            </div>
            <span className="hw-screw-dark" />
          </div>

          <div className="hw-well-dark p-3.5 flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 rounded-full border border-white/15 bg-[#191B1F] flex items-center justify-center relative">
              <Disc3 className="h-11 w-11 text-[#FF7B29]/85 group-hover:animate-vinyl" />
              <span className="absolute h-2.5 w-2.5 rounded-full bg-[#ECEAE3]" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#FF7B29]">
                JAMENDO MP3 // SPOTIFY
              </p>
              <p
                className="text-lg font-semibold text-[#ECEAE3] leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Music Room
              </p>
              <p className="font-mono text-[9.5px] text-[#8E8C84]">
                LIVE STREAM &amp; EMBEDS
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="hw-speaker-dark h-6 flex-1 rounded-[4px] opacity-80" />
            <span className="hw-keycap-orange px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.14em]">
              EJECT ↗
            </span>
          </div>
        </Link>

        {/* CMD-14 — Graphite AI Terminal Unit (3 cols) */}
        <Link
          href="/ai"
          className="md:col-span-3 lg:col-span-3 hw-module-dark p-4 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#2CE0A0", color: "#2CE0A0" }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A9890]">
                CMD-14
              </span>
            </div>
            <span className="hw-screw-dark" />
          </div>

          <div className="hw-lcd p-3.5 space-y-2 flex-1 flex flex-col justify-center">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#2CE0A0]">
              &gt;_ AI TERMINAL
            </p>
            <p
              className="text-xl font-bold text-[#F2FBF7] leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Assistant
            </p>
            <p className="font-mono text-[9.5px] text-[#7DA898]">
              GROQ / GEMINI · SAFE GATE
            </p>
          </div>

          <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#9A9890] group-hover:text-[#2CE0A0]">
            <span>LAUNCH CONSOLE</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        {/* CAL-02 — Plotter Grid Planner (4 cols) */}
        <Link
          href="/planner"
          className="md:col-span-3 lg:col-span-4 hw-module p-4 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#3A7AFE", color: "#3A7AFE" }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5851]">
                CAL-02 // PLANNER
              </span>
            </div>
            <span className="hw-screw" />
          </div>

          <div className="drafting-grid rounded-[8px] border border-[#18191B]/15 p-3.5 min-h-[108px] flex flex-col justify-between">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#3A7AFE]">
              {snapshot.events.length} SCHEDULED BLOCKS
            </p>
            {nextEvent ? (
              <div>
                <p
                  className="text-base font-bold text-[#18191B] truncate"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {nextEvent.title}
                </p>
                <p className="font-mono text-[10px] text-[#5A5851] tabular-nums">
                  {formatTimeRange(nextEvent.startAt, nextEvent.endAt)} ·{" "}
                  {formatShortDate(nextEvent.startAt)}
                </p>
              </div>
            ) : (
              <p
                className="text-lg font-semibold text-[#18191B]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Open Drafting Grid
              </p>
            )}
          </div>
        </Link>

        {/* FOL-05 — Typewriter Journal Tray (4 cols) */}
        <Link
          href="/journal"
          className="md:col-span-3 lg:col-span-4 hw-module p-4 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#B8472A", color: "#B8472A" }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5851]">
                FOL-05 // JOURNAL
              </span>
            </div>
            <span className="hw-screw" />
          </div>

          <div className="paper-surface rounded-[8px] border border-[#18191B]/15 p-3.5 min-h-[108px] flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#B8472A]">
              PRIVATE FOLIO · {snapshot.journal.length} PAGES
            </p>
            <div>
              <p className="font-serif text-lg font-normal text-[#18191B] truncate">
                {latestJournal?.title ?? "Begin writing quietly"}
              </p>
              <p className="text-xs text-[#5A5851] line-clamp-1">
                {latestJournal?.excerpt ?? "Private typewriter desk & public essays."}
              </p>
            </div>
          </div>
        </Link>

        {/* FLM-06 — 35mm Darkroom Film Box (4 cols) */}
        <Link
          href="/memories"
          className="md:col-span-6 lg:col-span-4 hw-module-dark p-4 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#E9A929", color: "#E9A929" }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A9890]">
                FLM-06 // MEMORIES
              </span>
            </div>
            <span className="hw-screw-dark" />
          </div>

          <div className="hw-well-dark p-2 flex items-center gap-3 min-h-[108px]">
            <img
              src="/artwork/memory-coastal.svg"
              alt="Memory contact frame"
              className="h-20 w-28 shrink-0 rounded-[4px] object-cover border border-white/10"
            />
            <div className="min-w-0 space-y-1">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#E9A929]">
                35MM ARCHIVE
              </p>
              <p
                className="text-lg font-semibold text-[#ECEAE3] leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Memory Vault
              </p>
              <p className="font-mono text-[9.5px] text-[#8E8C84]">
                {snapshot.photos.length} FRAMES LOGGED
              </p>
            </div>
          </div>
        </Link>

        {/* CRT-07 — Screening Room Monitor (4 cols) */}
        <Link
          href="/entertainment"
          className="md:col-span-3 lg:col-span-4 hw-module-dark p-4 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#E03E3E", color: "#E03E3E" }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A9890]">
                CRT-07 // CINEMA
              </span>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#E03E3E]">
              TMDB
            </span>
          </div>

          <div className="hw-well-dark p-3.5 min-h-[88px] flex flex-col justify-between">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#9A9890]">
              NOW QUEUED
            </p>
            <p
              className="text-lg font-semibold text-[#ECEAE3] truncate"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {watchingNow?.title ?? "Screening Room"}
            </p>
            <p className="font-mono text-[9.5px] text-[#8E8C84]">
              {watchingNow
                ? `${watchingNow.type} · ${watchingNow.releaseYear}`
                : `${snapshot.watchlist.length} TITLES SAVED`}
            </p>
          </div>
        </Link>

        {/* LOG-04 — Punch Card Growth Meter (4 cols) */}
        <Link
          href="/growth"
          className="md:col-span-3 lg:col-span-4 hw-module p-4 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#4E7A45", color: "#4E7A45" }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5851]">
                LOG-04 // GROWTH
              </span>
            </div>
            <span className="font-mono text-[9.5px] font-semibold text-[#4E7A45] tabular-nums">
              {doneHabits}/{snapshot.habits.length}
            </span>
          </div>

          <div className="hw-well p-3.5 space-y-2.5 min-h-[88px] flex flex-col justify-center">
            <p
              className="text-lg font-semibold text-[#18191B]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Daily Punch Card
            </p>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-3 flex-1 rounded-[2px] border border-[#18191B]/20 ${
                    i < Math.min(12, doneHabits * 2) ? "bg-[#4E7A45]" : "bg-[#EFECE4]"
                  }`}
                />
              ))}
            </div>
          </div>
        </Link>

        {/* LIB-09 — Card Catalogue Reading Room (4 cols) */}
        <Link
          href="/reading"
          className="md:col-span-6 lg:col-span-4 hw-module p-4 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="hw-led h-2 w-2"
                style={{ backgroundColor: "#7C5332", color: "#7C5332" }}
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5851]">
                LIB-09 // READING
              </span>
            </div>
            <span className="hw-screw" />
          </div>

          <div className="hw-ticket p-3.5 min-h-[88px] flex flex-col justify-between">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#7C5332]">
              LIBRARY CARD · {snapshot.books.length} VOLUMES
            </p>
            <p className="font-serif text-base text-[#18191B] truncate">
              {activeBook?.title ?? "Search Open Library"}
            </p>
            <p className="font-mono text-[9.5px] text-[#5A5851] tabular-nums">
              {activeBook
                ? `PG ${activeBook.currentPage} / ${activeBook.pageCount}`
                : "QUOTES & MARGINALIA"}
            </p>
          </div>
        </Link>

        {/* BOTTOM POCKET CARTRIDGES — 4 equal modules (3 cols each) */}
        {[
          {
            id: "chill",
            code: "RDO-10",
            label: "Chill Zone",
            meta: `${snapshot.chillActivities.length} RESETS`,
            accent: "#2C8A78",
            href: "/chill",
            pattern: "hw-speaker",
          },
          {
            id: "travel",
            code: "GPS-11",
            label: "Travel Atlas",
            meta: `${snapshot.trips.length} ROUTES`,
            accent: "#2D6485",
            href: "/travel",
            pattern: "drafting-grid",
          },
          {
            id: "learning",
            code: "LAB-12",
            label: "Learning Lab",
            meta: `${snapshot.learningGoals.length} DOSSIERS`,
            accent: "#49509A",
            href: "/learning",
            pattern: "hw-speaker",
          },
          {
            id: "food",
            code: "KTC-13",
            label: "Food & Recipes",
            meta: `${snapshot.recipes.length} PLATES`,
            accent: "#D95124",
            href: "/food",
            pattern: "paper-surface",
          },
        ].map((unit) => (
          <Link
            key={unit.id}
            href={unit.href}
            className="md:col-span-3 lg:col-span-3 hw-module p-3.5 flex flex-col justify-between gap-3 group transition hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="hw-led h-2 w-2"
                  style={{ backgroundColor: unit.accent, color: unit.accent }}
                />
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#5A5851]">
                  {unit.code}
                </span>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#5A5851] transition group-hover:text-[#FF4F17]" />
            </div>

            <div className="space-y-1">
              <p
                className="text-lg font-bold text-[#18191B]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {unit.label}
              </p>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#5A5851]">
                {unit.meta}
              </p>
            </div>

            <div className={`${unit.pattern} h-5 rounded-[4px] border border-[#18191B]/10 opacity-75`} />
          </Link>
        ))}
      </section>

      {/* =======================================================
          ROW 3: THERMAL CHRONICLE & QUOTE STRIP
         ======================================================= */}
      <section className="hw-module p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className="hw-led h-2 w-2 shrink-0"
            style={{ backgroundColor: "#FF4F17", color: "#FF4F17" }}
          />
          <p className="truncate font-mono text-[10.5px] text-[#3C3B36]">
            &ldquo;{quote.text}&rdquo;{" "}
            <span className="text-[#7E7B73]">— {quote.author.toUpperCase()}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#7E7B73]">
            {snapshot.activities.length} EVENTS LOGGED
          </span>
          <button
            onClick={() => setQuoteIdx((i) => i + 1)}
            className="hw-keycap inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em]"
          >
            <RefreshCw className="h-3 w-3" /> Next
          </button>
        </div>
      </section>
    </div>
  );
}
