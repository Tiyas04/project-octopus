"use client";

import React, { useState } from "react";
import { MapPin, Plus } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { formatShortDate } from "@/lib/utils";

export function TravelExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} LOCKING GPS-11 SATELLITES...
      </div>
    );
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
          title: title.trim(),
          destination: destination.trim(),
          startDate: "2027-05-10",
          endDate: "2027-05-17",
          notes: "Itinerary draft created in Travel & Places.",
        },
      }),
    });
    setTitle("");
    setDestination("");
    await refresh();
    toast("Waypoint logged to GPS-11");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Header Module */}
      <header className="hw-module p-4 sm:p-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#2D6485", color: "#2D6485" }}
            />
            <span>GPS-11 // FIELD COMPASS &amp; WAYPOINTS</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Travel &amp; Places
          </h1>
          <p className="text-sm text-[#5A5851] max-w-lg">
            Chart field itineraries, daily dispatches, expenses, and coordinates worth returning to.
          </p>
        </div>

        <div className="lg:col-span-5 hw-well p-2">
          <img
            src="/artwork/travel-alps.svg"
            alt="Alpine pass elevation plate"
            className="h-32 w-full rounded-[6px] object-cover border border-[#18191B]/12"
          />
        </div>
      </header>

      {/* Log Route Console */}
      <form
        onSubmit={createTrip}
        className="hw-module p-3.5 grid grid-cols-1 gap-3 sm:grid-cols-12 items-center"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Trip title (e.g. Autumn Lisbon)"
          className="sm:col-span-5 hw-well px-3 py-2 text-sm text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
        />
        <input
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Destination coordinates"
          className="sm:col-span-4 hw-well px-3 py-2 text-sm text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
        />
        <button
          type="submit"
          className="sm:col-span-3 hw-keycap-orange inline-flex items-center justify-center gap-1.5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
        >
          <Plus className="h-3.5 w-3.5" /> Log Route
        </button>
      </form>

      {/* Routes + Saved Coordinates */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="lg:col-span-8 hw-module p-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
              {"//"} ITINERARIES ({snapshot.trips.length})
            </span>
            <span className="hw-screw" />
          </div>

          <div className="drafting-grid rounded-[8px] border border-[#18191B]/15 p-3.5 space-y-3.5 min-h-[280px]">
            {snapshot.trips.length === 0 ? (
              <p className="py-16 text-center font-mono text-xs uppercase text-[#5A5851]">
                {"//"} NO ROUTES CHARTED YET
              </p>
            ) : (
              snapshot.trips.map((trip, idx) => (
                <article key={trip.id} className="hw-ticket overflow-hidden">
                  <div className="border-b border-dashed border-[#18191B]/20 bg-[#EFECE4] p-4 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#2D6485] tabular-nums">
                      <span>
                        RT-{String(idx + 1).padStart(2, "0")} {"//"} {trip.destination}
                      </span>
                      <span>
                        {formatShortDate(trip.startDate)} – {formatShortDate(trip.endDate)}
                      </span>
                    </div>
                    <h3
                      className="text-2xl font-bold text-[#18191B]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {trip.title}
                    </h3>
                    <p className="text-xs text-[#5A5851]">{trip.notes}</p>
                  </div>
                  <div className="divide-y divide-[#18191B]/10">
                    {trip.items.length ? (
                      trip.items.map((item) => (
                        <div key={item.id} className="grid grid-cols-12 gap-3 px-4 py-3 items-start">
                          <span className="col-span-3 sm:col-span-2 font-mono text-[10px] font-semibold uppercase text-[#2D6485] tabular-nums">
                            DAY {String(item.dayNumber).padStart(2, "0")}
                          </span>
                          <div className="col-span-7 sm:col-span-8">
                            <p className="text-sm font-semibold text-[#18191B]">{item.title}</p>
                            <p className="text-xs text-[#5A5851]">
                              {item.location} — {item.notes}
                            </p>
                          </div>
                          {typeof item.expense === "number" && (
                            <span className="col-span-2 text-right font-mono text-xs text-[#5A5851] tabular-nums">
                              ${item.expense}
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="px-4 py-4 font-mono text-[10px] uppercase text-[#7E7B73]">
                        {"//"} READY FOR STOPS &amp; NOTES
                      </p>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <aside className="lg:col-span-4 hw-module p-4 space-y-3 h-fit">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
              {"//"} SAVED PINS ({snapshot.savedPlaces.length})
            </span>
            <span className="hw-screw" />
          </div>

          <div className="hw-well p-2.5 space-y-2">
            {snapshot.savedPlaces.length === 0 ? (
              <p className="py-10 text-center font-mono text-[10px] uppercase text-[#7E7B73]">
                {"//"} NO PINS SAVED
              </p>
            ) : (
              snapshot.savedPlaces.map((pl) => (
                <div key={pl.id} className="hw-ticket p-3.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-sm text-[#18191B]">
                      <MapPin className="h-3.5 w-3.5 text-[#2D6485] shrink-0" />
                      {pl.name}
                    </span>
                    <span
                      className={`font-mono text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-[3px] ${
                        pl.visited
                          ? "bg-[#4E7A45]/15 text-[#4E7A45]"
                          : "bg-[#2D6485]/15 text-[#2D6485]"
                      }`}
                    >
                      {pl.visited ? "Visited" : "Saved"}
                    </span>
                  </div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#7E7B73]">
                    {pl.country} · {pl.category}
                  </p>
                  <p className="text-xs text-[#5A5851]">{pl.notes}</p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
