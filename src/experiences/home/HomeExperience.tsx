"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Feather,
  Film,
  Flame,
  Plus,
  Sparkles,
} from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { WORLDS } from "@/design-system/worlds";
import { WorldIcon } from "@/components/global/WorldIcon";
import { formatShortDate, formatTimeRange } from "@/lib/utils";

const QUOTES = [
  {
    text: "How we spend our days is, of course, how we spend our lives.",
    author: "Annie Dillard",
  },
  {
    text: "Attention is the rarest and purest form of generosity.",
    author: "Simone Weil",
  },
  {
    text: "Make each room in your day feel unmistakably like its own quiet world.",
    author: "DAYSPACE Principle",
  },
];

export function HomeExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [quickTask, setQuickTask] = useState("");
  const [saving, setSaving] = useState(false);
  const [clockText, setClockText] = useState<{ greeting: string; date: string; time: string }>({
    greeting: "Welcome back",
    date: "Personal Life OS",
    time: "",
  });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const hour = now.getHours();
      const greeting =
        hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      const date = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(now);
      const time = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }).format(now);
      setClockText({ greeting, date, time });
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="h-44 animate-pulse rounded-2xl bg-slate-200/60" />
          <div className="h-44 animate-pulse rounded-2xl bg-slate-200/60" />
          <div className="h-44 animate-pulse rounded-2xl bg-slate-200/60" />
        </div>
      </div>
    );
  }

  const todayTasks = snapshot.tasks.filter(
    (t) => t.status !== "COMPLETED" && t.status !== "CANCELLED"
  );
  const doneHabits = snapshot.habits.filter((h) => h.completedDates.length > 0).length;
  const activeBook = snapshot.books.find((b) => b.status === "CURRENTLY_READING");
  const watchingNow = snapshot.watchlist.find((w) => w.status === "WATCHING") ?? snapshot.watchlist[0];
  const latestJournal = snapshot.journal[0];
  const quote = QUOTES[0];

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
          category: "Quick Capture",
          dueDate: new Date().toISOString().slice(0, 10),
        }),
      });
      if (res.ok) {
        setQuickTask("");
        await refresh();
        toast("Captured to Tasks & Projects");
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
    toast(done ? "Task reopened" : "Task completed");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8 space-y-8">
      {/* Architectural Hero Banner */}
      <section className="relative overflow-hidden rounded-[28px] border border-stone-900/10 bg-[#EDE6DA] shadow-sm">
        <img
          src="/artwork/home-horizon.svg"
          alt="Golden morning horizon"
          className="h-64 sm:h-76 w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#181B20]/82 via-[#181B20]/30 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-9 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-md">
              <Clock className="h-3.5 w-3.5 text-amber-200" />
              {clockText.date}
              {clockText.time ? ` · ${clockText.time}` : ""}
            </span>
            <Link
              href="/ai"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition hover:bg-white/25"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-200" />
              Ask DAYSPACE AI
            </Link>
          </div>

          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-white">
              {clockText.greeting}, {snapshot.profile.displayName}.
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-stone-100/90 italic font-serif">
              &ldquo;{quote.text}&rdquo; <span className="not-italic text-amber-200/90 font-sans text-xs ml-1">— {quote.author}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Quick Capture Bar */}
      <form
        onSubmit={handleQuickAdd}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-stone-900/10 bg-white p-2.5 shadow-xs"
      >
        <div className="flex flex-1 items-center gap-2.5 px-2.5">
          <Plus className="h-4 w-4 text-amber-700 shrink-0" />
          <input
            value={quickTask}
            onChange={(e) => setQuickTask(e.target.value)}
            placeholder="Quick capture a task for today..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none py-1.5"
          />
        </div>
        <button
          type="submit"
          disabled={saving || !quickTask.trim()}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-40"
        >
          {saving ? "Adding..." : "Add Task"}
        </button>
      </form>

      {/* Today Overview Grid */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Today's Priorities */}
        <div className="lg:col-span-5 rounded-2xl border border-stone-900/8 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-medium text-slate-900">Today&apos;s Focus</h2>
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:underline"
            >
              All tasks <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {todayTasks.length ? (
              todayTasks.slice(0, 4).map((task) => {
                const done = task.status === "COMPLETED";
                return (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task.id, done)}
                    className="flex w-full items-start gap-3 rounded-xl border border-stone-100 bg-stone-50/70 px-3.5 py-2.5 text-left transition hover:border-amber-200 hover:bg-amber-50/40"
                  >
                    {done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {task.category} · {task.priority}
                        {task.dueDate ? ` · Due ${formatShortDate(task.dueDate)}` : ""}
                      </p>
                    </div>
                  </button>
                );
              })
            ) : (
              <p className="rounded-xl border border-dashed border-stone-200 p-5 text-center text-xs text-slate-400">
                No tasks yet — capture your first task above.
              </p>
            )}
          </div>
        </div>

        {/* Upcoming Schedule */}
        <div className="lg:col-span-4 rounded-2xl border border-stone-900/8 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-medium text-slate-900">Rhythm & Schedule</h2>
            <Link
              href="/planner"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
            >
              Planner <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {snapshot.events.length ? (
              snapshot.events.slice(0, 4).map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-start gap-3 rounded-xl bg-stone-50/80 px-3.5 py-2.5"
                >
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: evt.colorHex }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{evt.title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                      <CalendarDays className="h-3 w-3" />
                      {formatShortDate(evt.calendarDate)} · {formatTimeRange(evt.startAt, evt.endAt)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-stone-200 p-5 text-center text-xs text-slate-400">
                Your schedule is completely open.
              </p>
            )}
          </div>
        </div>

        {/* Growth & Streaks Summary */}
        <div className="lg:col-span-3 rounded-2xl border border-emerald-900/10 bg-gradient-to-br from-emerald-50 to-teal-50/70 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                <Flame className="h-4 w-4 text-amber-500" />
                Growth Pulse
              </span>
              <Link href="/growth" className="text-xs font-medium text-emerald-800 hover:underline">
                Open
              </Link>
            </div>
            <p className="font-serif text-4xl font-medium text-emerald-950">
              {doneHabits}
              <span className="text-lg text-emerald-700">/{snapshot.habits.length}</span>
            </p>
            <p className="mt-1 text-xs text-emerald-800/80">
              Active habits building steady rhythm this week
            </p>
          </div>

          <div className="mt-5 space-y-2.5">
            {snapshot.goals.slice(0, 2).map((goal) => (
              <div key={goal.id}>
                <div className="flex justify-between text-xs font-medium text-emerald-950 mb-1">
                  <span className="truncate pr-2">{goal.title}</span>
                  <span>{goal.progressPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-emerald-200/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${goal.progressPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cross-Module Snapshots */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Latest Journal */}
        <Link
          href="/journal"
          className="group overflow-hidden rounded-2xl border border-stone-900/8 bg-[#FAF6EF] shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-amber-900/75 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <Feather className="h-3.5 w-3.5" /> Latest Journal
              </span>
              <span>{latestJournal?.mood}</span>
            </div>
            <h3 className="font-serif text-lg font-medium text-stone-900 group-hover:text-amber-900">
              {latestJournal?.title ?? "Write your first private entry"}
            </h3>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-600">
              {latestJournal?.excerpt ?? "Your private writing sanctuary starts completely empty and belongs only to you."}
            </p>
          </div>
        </Link>

        {/* Currently Reading */}
        <Link
          href="/reading"
          className="group overflow-hidden rounded-2xl border border-stone-900/8 bg-[#F4EEE4] shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-stone-700 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> Currently Reading
              </span>
              <span className="font-mono">
                {activeBook ? `${Math.round((activeBook.currentPage / activeBook.pageCount) * 100)}%` : "—"}
              </span>
            </div>
            {activeBook ? (
              <>
                <h3 className="font-serif text-lg font-medium text-stone-900">{activeBook.title}</h3>
                <p className="text-xs text-stone-600 mt-0.5">{activeBook.authors.join(", ")}</p>
                <div className="mt-4 h-1.5 rounded-full bg-stone-300/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-800"
                    style={{ width: `${Math.round((activeBook.currentPage / activeBook.pageCount) * 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] font-mono text-stone-500">
                  Page {activeBook.currentPage} of {activeBook.pageCount}
                </p>
              </>
            ) : (
              <p className="text-sm text-stone-500">Pick a book from the shelf.</p>
            )}
          </div>
        </Link>

        {/* Entertainment Spotlight */}
        <Link
          href="/entertainment"
          className="group relative overflow-hidden rounded-2xl bg-[#0D1017] text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <img
            src={watchingNow?.posterUrl ?? "/artwork/cinema-noir.svg"}
            alt={watchingNow?.title ?? "Cinema"}
            className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />
          <div className="relative p-5 flex h-full flex-col justify-between min-h-[164px]">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm">
              <Film className="h-3 w-3 text-rose-300" />
              {watchingNow?.status === "WATCHING" ? "Continue Watching" : "Watchlist Highlight"}
            </span>
            <div>
              <h3 className="font-serif text-xl font-medium">
                {watchingNow?.title ?? "Discover films & series"}
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                {watchingNow
                  ? watchingNow.type === "SERIES" && watchingNow.currentSeason
                    ? `Season ${watchingNow.currentSeason} · Episode ${watchingNow.currentEpisode}`
                    : `${watchingNow.releaseYear} · ${watchingNow.genres.join(", ")}`
                  : "Search live via TMDB to build your watchlist"}
              </p>
            </div>
          </div>
        </Link>
      </section>

      {/* Explore All Worlds Gateway */}
      <section>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-serif text-2xl font-medium text-slate-900">Your Worlds</h2>
            <p className="text-sm text-slate-500">
              Every activity has its own palette, typography, and atmosphere.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {WORLDS.filter((w) => w.id !== "home").map((world) => (
            <Link
              key={world.id}
              href={world.href}
              className="group relative overflow-hidden rounded-2xl border border-stone-900/8 p-4 transition hover:-translate-y-0.5 hover:shadow-md"
              style={{
                backgroundColor: world.theme === "dark" ? "#0D111A" : "#FFFFFF",
                color: world.theme === "dark" ? "#F8FAFC" : "#0F172A",
              }}
            >
              {world.artwork && (
                <>
                  <img
                    src={world.artwork}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-20 transition duration-500 group-hover:scale-105 group-hover:opacity-30"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        world.theme === "dark"
                          ? "linear-gradient(135deg, rgba(11,15,24,0.88), rgba(11,15,24,0.65))"
                          : "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(255,255,255,0.72))",
                    }}
                  />
                </>
              )}
              <div className="relative flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs"
                    style={{ backgroundColor: world.accent }}
                  >
                    <WorldIcon id={world.id} className="h-4 w-4" />
                  </span>
                  <ArrowUpRight
                    className={
                      world.theme === "dark"
                        ? "h-4 w-4 text-slate-400 group-hover:text-white"
                        : "h-4 w-4 text-slate-400 group-hover:text-slate-900"
                    }
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{world.label}</h3>
                  <p
                    className={
                      world.theme === "dark"
                        ? "mt-0.5 text-xs text-slate-300"
                        : "mt-0.5 text-xs text-slate-500"
                    }
                  >
                    {world.tagline}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Cross-Module Timeline */}
      <section className="rounded-2xl border border-stone-900/8 bg-white p-5 shadow-xs">
        <h2 className="font-serif text-xl font-medium text-slate-900 mb-4">Unified Timeline</h2>
        <div className="space-y-3">
          {snapshot.activities.slice(0, 5).map((act) => (
            <div key={act.id} className="flex items-center gap-3 text-sm">
              <span className="h-2 w-2 rounded-full bg-amber-600 shrink-0" />
              <span className="text-slate-800">{act.summary}</span>
              <span className="ml-auto hidden sm:inline font-mono text-[11px] uppercase text-slate-400">
                {act.module}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
