"use client";

import React, { useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { formatShortDate, formatTimeRange } from "@/lib/utils";

const VIEWS = ["agenda", "week", "day"] as const;
const EVENT_COLORS = ["#3A7AFE", "#1F5E5B", "#FF4F17", "#4E7A45", "#7C5332", "#E9A929"];

export function PlannerExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [view, setView] = useState<(typeof VIEWS)[number]>("agenda");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-12-29");
  const [startTime, setStartTime] = useState("15:00");
  const [endTime, setEndTime] = useState("16:30");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Deep Work");
  const [colorHex, setColorHex] = useState(EVENT_COLORS[0]);

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} INITIALIZING CAL-02 PLOTTER GRID...
      </div>
    );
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
      toast("Block plotted to CAL-02");
    }
  };

  const handleDelete = async (eventId: string) => {
    await fetch(`/api/v1/calendar/events/${eventId}`, { method: "DELETE" });
    await refresh();
    toast("Block removed", "info");
  };

  const sortedEvents = [...snapshot.events].sort((a, b) => a.startAt.localeCompare(b.startAt));
  const upcomingDates = Array.from(new Set(sortedEvents.map((e) => e.calendarDate))).sort();
  const weekDays = ["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"];
  const dayEvents = sortedEvents.filter((e) => e.calendarDate === date);
  const deadlines = snapshot.tasks.filter((t) => t.dueDate && t.status !== "COMPLETED");

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Module Header Bar */}
      <header className="hw-module p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="hw-led h-2 w-2" style={{ backgroundColor: "#3A7AFE", color: "#3A7AFE" }} />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
              CAL-02 // PLOTTER GRID · {snapshot.profile.timezone}
            </span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Planner
          </h1>
        </div>

        {/* Recessed View Switcher */}
        <div className="hw-well p-1 flex items-center gap-1">
          {VIEWS.map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] transition ${
                view === v
                  ? "hw-keycap text-[#18191B]"
                  : "text-[#5A5851] hover:text-[#18191B]"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main Drafting Sheet */}
        <div className="lg:col-span-8 hw-module p-4 space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5851]">
              {"//"} OUTPUT SHEET ({sortedEvents.length} BLOCKS)
            </span>
            <span className="hw-screw" />
          </div>

          <div className="drafting-grid rounded-[8px] border border-[#18191B]/15 p-3.5 sm:p-5 min-h-[420px]">
            {view === "agenda" && (
              upcomingDates.length === 0 ? (
                <div className="hw-ticket p-10 text-center space-y-2 max-w-md mx-auto mt-10">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#3A7AFE]">
                    {"//"} GRID EMPTY
                  </p>
                  <p
                    className="text-lg font-bold text-[#18191B]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    No blocks plotted yet
                  </p>
                  <p className="text-xs text-[#5A5851]">
                    Use the block scheduler on the right to place focused hours on the sheet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingDates.map((d) => {
                    const items = sortedEvents.filter((e) => e.calendarDate === d);
                    return (
                      <section key={d} className="hw-ticket overflow-hidden">
                        <div className="flex items-center justify-between border-b border-dashed border-[#18191B]/20 bg-[#EFECE4] px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                          <span className="text-[#18191B]">
                            {formatShortDate(d)} · {d}
                          </span>
                          <span className="text-[#5A5851]">{items.length} blocks</span>
                        </div>
                        <div className="divide-y divide-[#18191B]/10">
                          {items.map((evt) => (
                            <div key={evt.id} className="group flex items-start gap-3.5 px-4 py-3.5">
                              <span
                                className="mt-1 h-9 w-1.5 shrink-0 rounded-[2px]"
                                style={{ backgroundColor: evt.colorHex }}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] text-[#5A5851]">
                                  <span className="tabular-nums font-semibold">
                                    {formatTimeRange(evt.startAt, evt.endAt)}
                                  </span>
                                  <span
                                    className="px-1.5 py-0.5 rounded-[3px] text-[9px] font-semibold uppercase tracking-[0.12em] text-white"
                                    style={{ backgroundColor: evt.colorHex }}
                                  >
                                    {evt.category}
                                  </span>
                                </div>
                                <p
                                  className="mt-1 text-base font-bold text-[#18191B]"
                                  style={{ fontFamily: "var(--font-display)" }}
                                >
                                  {evt.title}
                                </p>
                                {evt.location && (
                                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5A5851]">
                                    <MapPin className="h-3 w-3" /> {evt.location}
                                  </p>
                                )}
                              </div>
                              <button
                                onClick={() => handleDelete(evt.id)}
                                className="hw-keycap p-1.5 text-[#5A5851] opacity-0 transition group-hover:opacity-100 hover:text-[#FF4F17]"
                                aria-label="Delete event"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )
            )}

            {view === "week" && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
                {weekDays.map((d) => {
                  const items = sortedEvents.filter((e) => e.calendarDate === d);
                  return (
                    <div key={d} className="hw-ticket p-3 min-h-[155px] space-y-2">
                      <p className="border-b border-dashed border-[#18191B]/20 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#18191B]">
                        {formatShortDate(d)}
                      </p>
                      {items.length ? (
                        items.map((evt) => (
                          <div
                            key={evt.id}
                            className="rounded-[4px] border-l-[3px] bg-[#EFECE4] px-2 py-1.5 text-xs"
                            style={{ borderLeftColor: evt.colorHex }}
                          >
                            <p className="font-semibold text-[#18191B] line-clamp-2">{evt.title}</p>
                            <p className="mt-0.5 font-mono text-[9.5px] text-[#5A5851] tabular-nums">
                              {formatTimeRange(evt.startAt, evt.endAt)}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="font-mono text-[10px] uppercase text-[#8E8A80]">Open</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {view === "day" && (
              <div className="hw-ticket p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#18191B]/20 pb-3">
                  <h2
                    className="text-xl font-bold text-[#18191B]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Day Sheet // {formatShortDate(date)}
                  </h2>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="hw-well px-3 py-1.5 font-mono text-xs text-[#18191B]"
                  />
                </div>
                {dayEvents.length ? (
                  <div className="divide-y divide-[#18191B]/10">
                    {dayEvents.map((evt) => (
                      <div key={evt.id} className="flex items-center gap-4 py-3">
                        <div
                          className="h-9 w-1.5 rounded-[2px]"
                          style={{ backgroundColor: evt.colorHex }}
                        />
                        <div>
                          <p className="font-mono text-[10px] text-[#5A5851] tabular-nums">
                            {formatTimeRange(evt.startAt, evt.endAt)}
                          </p>
                          <p
                            className="text-base font-bold text-[#18191B]"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {evt.title}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-10 text-center font-mono text-xs uppercase text-[#7E7B73]">
                    {"//"} NO BLOCKS FOR THIS DATE
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Hardware Input Console + Deadlines */}
        <aside className="lg:col-span-4 space-y-5">
          <form onSubmit={handleAddEvent} className="hw-module p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
                <Plus className="h-3.5 w-3.5 text-[#FF4F17]" /> Plot New Block
              </span>
              <span className="hw-screw" />
            </div>

            <div className="hw-well p-3 space-y-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Block title..."
                className="w-full rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 text-sm font-medium text-[#18191B] placeholder:text-[#8E8A80] focus:outline-none"
                required
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="col-span-2 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 font-mono text-xs text-[#18191B]"
                />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 font-mono text-xs text-[#18191B]"
                />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-3 py-2 font-mono text-xs text-[#18191B]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Category"
                  className="rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs focus:outline-none"
                />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location"
                  className="rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#5A5851]">
                  Ink Color
                </span>
                <div className="flex items-center gap-2">
                  {EVENT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setColorHex(hex)}
                      className={`h-5 w-5 rounded-[4px] border border-black/20 transition ${
                        colorHex === hex ? "ring-2 ring-offset-1 ring-[#18191B]" : "opacity-75"
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Color ${hex}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="hw-keycap-orange w-full py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em]"
            >
              Plot on Grid
            </button>
          </form>

          <div className="hw-module p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
                {"//"} Task Deadlines ({deadlines.length})
              </h3>
              <span className="hw-screw" />
            </div>

            <div className="hw-well p-2.5 space-y-2">
              {deadlines.length === 0 ? (
                <p className="py-3 text-center font-mono text-[10px] uppercase text-[#7E7B73]">
                  All clear
                </p>
              ) : (
                deadlines.map((t) => (
                  <div
                    key={t.id}
                    className="hw-ticket flex items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <span className="truncate font-semibold text-[#18191B]">{t.title}</span>
                    <span className="shrink-0 font-mono text-[9.5px] text-[#5A5851] tabular-nums">
                      {t.dueDate ? formatShortDate(t.dueDate) : "—"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
