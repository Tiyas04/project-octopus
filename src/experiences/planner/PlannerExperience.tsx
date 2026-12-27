"use client";

import React, { useState } from "react";
import { CalendarDays, Clock, MapPin, Plus, Trash2 } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { formatShortDate, formatTimeRange } from "@/lib/utils";

const VIEWS = ["agenda", "week", "day"] as const;
const EVENT_COLORS = ["#0F766E", "#1D4ED8", "#B45309", "#BE123C", "#4338CA", "#15803D"];

export function PlannerExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [view, setView] = useState<(typeof VIEWS)[number]>("agenda");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-12-27");
  const [startTime, setStartTime] = useState("15:00");
  const [endTime, setEndTime] = useState("16:30");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Deep Work");
  const [colorHex, setColorHex] = useState(EVENT_COLORS[0]);

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-slate-500">Loading planner...</div>;
  }

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch("/api/v1/calendar/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        calendarDate: date,
        startTime,
        endTime,
        location,
        category,
        colorHex,
        isAllDay: false,
      }),
    });
    if (res.ok) {
      setTitle("");
      setLocation("");
      await refresh();
      toast("Event scheduled in Planner");
    }
  };

  const handleDelete = async (eventId: string) => {
    await fetch(`/api/v1/calendar/events/${eventId}`, { method: "DELETE" });
    await refresh();
    toast("Event removed", "info");
  };

  const sortedEvents = [...snapshot.events].sort((a, b) => a.startAt.localeCompare(b.startAt));
  const upcomingDates = Array.from(new Set(sortedEvents.map((e) => e.calendarDate))).sort();

  const weekDays = ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"];
  const dayEvents = sortedEvents.filter((e) => e.calendarDate === date);
  const deadlines = snapshot.tasks.filter((t) => t.dueDate && t.status !== "COMPLETED");

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#F5F7F8]">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 space-y-6">
        {/* Swiss-editorial minimal header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-700">
              Structured Time · {snapshot.profile.timezone}
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Planner</h1>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {VIEWS.map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                  view === v ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Calendar main column */}
          <div className="lg:col-span-8 space-y-5">
            {view === "agenda" && (
              <div className="space-y-4">
                {upcomingDates.map((d) => {
                  const items = sortedEvents.filter((e) => e.calendarDate === d);
                  return (
                    <div key={d} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-2.5">
                        <span className="font-mono text-xs font-semibold text-slate-700">
                          {formatShortDate(d)} · {d}
                        </span>
                        <span className="text-[11px] text-slate-400">{items.length} blocks</span>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {items.map((evt) => (
                          <div key={evt.id} className="flex items-start gap-4 px-5 py-3.5 group">
                            <span
                              className="mt-1 h-10 w-1 shrink-0 rounded-full"
                              style={{ backgroundColor: evt.colorHex }}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-slate-500">
                                  {formatTimeRange(evt.startAt, evt.endAt)}
                                </span>
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                                  {evt.category}
                                </span>
                              </div>
                              <p className="mt-1 text-sm font-semibold text-slate-900">{evt.title}</p>
                              {evt.location && (
                                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                  <MapPin className="h-3 w-3" /> {evt.location}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => handleDelete(evt.id)}
                              className="rounded-lg p-1.5 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600"
                              aria-label="Delete event"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {view === "week" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                {weekDays.map((d) => {
                  const items = sortedEvents.filter((e) => e.calendarDate === d);
                  return (
                    <div
                      key={d}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 min-h-[160px]"
                    >
                      <p className="font-mono text-xs font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-2">
                        {formatShortDate(d)}
                      </p>
                      <div className="space-y-2">
                        {items.length ? (
                          items.map((evt) => (
                            <div
                              key={evt.id}
                              className="rounded-lg p-2 text-xs text-white"
                              style={{ backgroundColor: evt.colorHex }}
                            >
                              <p className="font-semibold line-clamp-2">{evt.title}</p>
                              <p className="mt-0.5 font-mono text-[10px] opacity-85">
                                {formatTimeRange(evt.startAt, evt.endAt)}
                              </p>
                            </div>
                          ))
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">Open space</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {view === "day" && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    Focus Blocks · {formatShortDate(date)}
                  </h2>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 font-mono text-xs"
                  />
                </div>
                {dayEvents.length ? (
                  <div className="space-y-3">
                    {dayEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-4 flex items-center gap-4"
                      >
                        <div
                          className="h-12 w-1.5 rounded-full"
                          style={{ backgroundColor: evt.colorHex }}
                        />
                        <div>
                          <p className="font-mono text-xs text-slate-500">
                            {formatTimeRange(evt.startAt, evt.endAt)}
                          </p>
                          <p className="text-sm font-semibold text-slate-900">{evt.title}</p>
                          {evt.description && (
                            <p className="text-xs text-slate-500 mt-0.5">{evt.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
                    No scheduled blocks on this day yet.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right rail: create event + task deadlines */}
          <div className="lg:col-span-4 space-y-5">
            <form
              onSubmit={handleAddEvent}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Plus className="h-4 w-4 text-teal-700" />
                Schedule Time Block
              </div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Event or focus block title"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                required
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="col-span-2 rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs"
                />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs"
                />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Category"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                {EVENT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setColorHex(hex)}
                    className={`h-6 w-6 rounded-full transition ${
                      colorHex === hex ? "ring-2 ring-offset-2 ring-slate-900" : ""
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Color ${hex}`}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800"
              >
                Add to Planner
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
                <CalendarDays className="h-4 w-4 text-slate-500" />
                Integrated Task Deadlines
              </h3>
              <div className="space-y-2.5">
                {deadlines.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-slate-700">{t.title}</span>
                    <span className="shrink-0 font-mono text-slate-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {t.dueDate ? formatShortDate(t.dueDate) : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
