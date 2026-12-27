"use client";

import React, { useState } from "react";
import { Compass, MapPin, Plus } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { formatShortDate } from "@/lib/utils";

export function TravelExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-sky-800">Unfolding atlas...</div>;
  }

  const createTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !destination.trim()) return;
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "trip_create",
        trip: {
          title,
          destination,
          startDate: "2027-05-10",
          endDate: "2027-05-17",
          notes: "Itinerary draft created in Travel & Places.",
        },
      }),
    });
    setTitle("");
    setDestination("");
    await refresh();
    toast("Trip added to Travel Atlas");
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#F2F6F9]">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 space-y-8">
        <section className="relative overflow-hidden rounded-3xl shadow-sm">
          <img
            src="/artwork/travel-alps.svg"
            alt="Alpine mountain pass"
            className="h-60 sm:h-72 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E2F44]/90 via-[#0E2F44]/35 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-9 text-white">
            <span className="inline-flex w-fit items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-sky-200">
              <Compass className="h-3.5 w-3.5" /> Exploratory Atlas
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-medium">Travel & Places</h1>
          </div>
        </section>

        {/* New Trip */}
        <form
          onSubmit={createTrip}
          className="flex flex-wrap gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Trip title (e.g. Autumn Lisbon)"
            className="min-w-[180px] flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Destination"
            className="min-w-[140px] rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D5B79] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15455C]"
          >
            <Plus className="h-4 w-4" /> Plan Trip
          </button>
        </form>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-5">
            {snapshot.trips.map((trip) => (
              <div
                key={trip.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="p-6 border-b border-slate-100">
                  <p className="font-mono text-xs text-[#1D5B79]">
                    {trip.destination} · {formatShortDate(trip.startDate)} – {formatShortDate(trip.endDate)}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-slate-900">
                    {trip.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">{trip.notes}</p>
                </div>
                <div className="divide-y divide-slate-100">
                  {trip.items.length ? (
                    trip.items.map((item) => (
                      <div key={item.id} className="flex items-start gap-4 px-6 py-4">
                        <span className="rounded-lg bg-sky-50 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1D5B79]">
                          Day {item.dayNumber}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {item.location} — {item.notes}
                          </p>
                        </div>
                        {typeof item.expense === "number" && (
                          <span className="font-mono text-xs text-slate-500">
                            ${item.expense}
                          </span>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="p-6 text-xs text-slate-400">
                      Ready for itinerary stops and travel notes.
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500 px-1">
              Saved Places
            </h2>
            {snapshot.savedPlaces.map((pl) => (
              <div key={pl.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <MapPin className="h-4 w-4 text-[#1D5B79]" />
                    {pl.name}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      pl.visited ? "bg-emerald-50 text-emerald-700" : "bg-sky-50 text-sky-700"
                    }`}
                  >
                    {pl.visited ? "Visited" : "Saved"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {pl.country} · {pl.category}
                </p>
                <p className="text-xs text-slate-600">{pl.notes}</p>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}
