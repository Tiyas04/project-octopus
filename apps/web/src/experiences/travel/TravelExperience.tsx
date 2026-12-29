"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { formatShortDate } from "@/lib/utils";
import type { TripDTO } from "@/types/dayspace";

export function TravelExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();

  // Create Trip state
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [showMoreTripFields, setShowMoreTripFields] = useState(false);

  // Open / Edit / Add Stop state
  const [openTripId, setOpenTripId] = useState<string | null>(null);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDest, setEditDest] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const [stopDay, setStopDay] = useState("1");
  const [stopTitle, setStopTitle] = useState("");
  const [stopLoc, setStopLoc] = useState("");
  const [stopNotes, setStopNotes] = useState("");
  const [stopExpense, setStopExpense] = useState("");

  // Saved Pins state
  const [showAddPin, setShowAddPin] = useState(false);
  const [pinName, setPinName] = useState("");
  const [pinCountry, setPinCountry] = useState("");
  const [pinCategory, setPinCategory] = useState("Landmark");
  const [pinNotes, setPinNotes] = useState("");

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
    const todayIso = new Date().toISOString().slice(0, 10);
    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "trip_create",
        trip: {
          title: title.trim(),
          destination: destination.trim(),
          startDate: startDate || todayIso,
          endDate: endDate || startDate || todayIso,
          notes: notes.trim() || "Field itinerary logged in Travel & Places.",
        },
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { trip?: TripDTO };
      setTitle("");
      setDestination("");
      setNotes("");
      setShowMoreTripFields(false);
      await refresh();
      if (data.trip?.id) setOpenTripId(data.trip.id);
      toast("Waypoint logged to GPS-11");
    }
  };

  const beginEditTrip = (trip: TripDTO) => {
    setEditingTripId(trip.id);
    setOpenTripId(trip.id);
    setEditTitle(trip.title);
    setEditDest(trip.destination);
    setEditStart(trip.startDate);
    setEditEnd(trip.endDate);
    setEditNotes(trip.notes);
  };

  const saveEditTrip = async (e: React.FormEvent, tripId: string) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "trip_update",
        id: tripId,
        tripPatch: {
          title: editTitle.trim(),
          destination: editDest.trim(),
          startDate: editStart,
          endDate: editEnd,
          notes: editNotes.trim(),
        },
      }),
    });
    if (res.ok) {
      setEditingTripId(null);
      await refresh();
      toast("Route updated");
    }
  };

  const deleteTrip = async (tripId: string, tripTitle: string) => {
    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "trip_delete", id: tripId }),
    });
    if (res.ok) {
      if (openTripId === tripId) setOpenTripId(null);
      if (editingTripId === tripId) setEditingTripId(null);
      await refresh();
      toast(`Deleted "${tripTitle}"`, "info");
    }
  };

  const addStop = async (e: React.FormEvent, tripId: string) => {
    e.preventDefault();
    if (!stopTitle.trim()) return;
    const parsedExp = stopExpense.trim() ? Number(stopExpense) : undefined;
    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "trip_add_item",
        id: tripId,
        tripItem: {
          dayNumber: Math.max(1, Number(stopDay) || 1),
          title: stopTitle.trim(),
          location: stopLoc.trim(),
          notes: stopNotes.trim(),
          ...(typeof parsedExp === "number" && !Number.isNaN(parsedExp) ? { expense: parsedExp } : {}),
        },
      }),
    });
    if (res.ok) {
      setStopTitle("");
      setStopLoc("");
      setStopNotes("");
      setStopExpense("");
      await refresh();
      toast("Stop added to itinerary");
    }
  };

  const deleteStop = async (tripId: string, itemId: string) => {
    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "trip_delete_item", id: tripId, itemId }),
    });
    if (res.ok) {
      await refresh();
      toast("Stop removed", "info");
    }
  };

  const addPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinName.trim()) return;
    const res = await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "place_create",
        place: {
          name: pinName.trim(),
          country: pinCountry.trim() || "India",
          category: pinCategory.trim() || "Landmark",
          notes: pinNotes.trim(),
          visited: false,
        },
      }),
    });
    if (res.ok) {
      setPinName("");
      setPinCountry("");
      setPinNotes("");
      setShowAddPin(false);
      await refresh();
      toast("Pin saved");
    }
  };

  const togglePin = async (placeId: string) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "place_toggle", id: placeId }),
    });
    await refresh();
  };

  const deletePin = async (placeId: string) => {
    await fetch("/api/v1/extended", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "place_delete", id: placeId }),
    });
    await refresh();
    toast("Pin removed", "info");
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
            <span>GPS-11 {"//"} FIELD COMPASS &amp; WAYPOINTS</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Travel &amp; Places
          </h1>
          <p className="text-sm text-[#5A5851] max-w-lg">
            Chart field itineraries, open routes to add stops &amp; expenses, edit dates, or manage saved pins.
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
      <form onSubmit={createTrip} className="hw-module p-3.5 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-center">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Trip title (e.g. Banaras Trip)"
            className="sm:col-span-4 hw-well px-3 py-2 text-sm text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
            required
          />
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Destination (e.g. Varanasi, India)"
            className="sm:col-span-3 hw-well px-3 py-2 text-sm text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
            required
          />
          <button
            type="button"
            onClick={() => setShowMoreTripFields((v) => !v)}
            className="sm:col-span-2 hw-keycap py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]"
          >
            {showMoreTripFields ? "Hide Dates" : "Dates / Note"}
          </button>
          <button
            type="submit"
            className="sm:col-span-3 hw-keycap-orange inline-flex items-center justify-center gap-1.5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
          >
            <Plus className="h-3.5 w-3.5" /> Log Route
          </button>
        </div>

        {showMoreTripFields && (
          <div className="hw-well p-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <label className="sm:col-span-3 space-y-1">
              <span className="block font-mono text-[9px] uppercase text-[#5A5851]">Start Date</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="sm:col-span-3 space-y-1">
              <span className="block font-mono text-[9px] uppercase text-[#5A5851]">End Date</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="sm:col-span-6 space-y-1">
              <span className="block font-mono text-[9px] uppercase text-[#5A5851]">Trip Notes</span>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ghats, temples, food spots, train timings..."
                className="w-full rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs"
              />
            </label>
          </div>
        )}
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
              snapshot.trips.map((trip, idx) => {
                const isOpen = openTripId === trip.id;
                const isEditing = editingTripId === trip.id;
                const totalExpense = trip.items.reduce(
                  (sum, it) => sum + (typeof it.expense === "number" ? it.expense : 0),
                  0
                );

                return (
                  <article key={trip.id} className="hw-ticket overflow-hidden">
                    {/* Trip Header Row */}
                    <div className="border-b border-dashed border-[#18191B]/20 bg-[#EFECE4] p-4 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setOpenTripId(isOpen ? null : trip.id)}
                          className="min-w-0 flex-1 text-left space-y-1"
                        >
                          <div className="flex flex-wrap items-center gap-3 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#2D6485] tabular-nums">
                            <span>
                              RT-{String(idx + 1).padStart(2, "0")} {"//"} {trip.destination}
                            </span>
                            <span>
                              {formatShortDate(trip.startDate)} – {formatShortDate(trip.endDate)}
                            </span>
                            {totalExpense > 0 && (
                              <span className="text-[#4E7A45]">TOTAL: {totalExpense}</span>
                            )}
                          </div>
                          <h3
                            className="text-2xl font-bold text-[#18191B]"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {trip.title}
                          </h3>
                          <p className="text-xs text-[#5A5851]">{trip.notes}</p>
                        </button>

                        {/* Always-visible hardware actions */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setOpenTripId(isOpen ? null : trip.id)}
                            className="hw-keycap inline-flex items-center gap-1 px-2.5 py-1.5 font-mono text-[9.5px] font-semibold uppercase"
                            aria-label={isOpen ? "Collapse trip" : "Open trip"}
                          >
                            {isOpen ? (
                              <>
                                <ChevronUp className="h-3 w-3" /> Close
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3 w-3" /> Open
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => (isEditing ? setEditingTripId(null) : beginEditTrip(trip))}
                            className="hw-keycap p-1.5 text-[#18191B]"
                            title="Edit trip"
                            aria-label="Edit trip"
                          >
                            {isEditing ? <X className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteTrip(trip.id, trip.title)}
                            className="hw-keycap p-1.5 text-[#FF4F17] hover:bg-[#FF4F17] hover:text-white"
                            title="Delete trip"
                            aria-label="Delete trip"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Inline Edit Form */}
                      {isEditing && (
                        <form
                          onSubmit={(e) => void saveEditTrip(e, trip.id)}
                          className="hw-well p-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12"
                        >
                          <input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            placeholder="Trip title"
                            className="sm:col-span-6 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs font-semibold"
                            required
                          />
                          <input
                            value={editDest}
                            onChange={(e) => setEditDest(e.target.value)}
                            placeholder="Destination"
                            className="sm:col-span-6 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="date"
                            value={editStart}
                            onChange={(e) => setEditStart(e.target.value)}
                            className="sm:col-span-3 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 font-mono text-xs"
                          />
                          <input
                            type="date"
                            value={editEnd}
                            onChange={(e) => setEditEnd(e.target.value)}
                            className="sm:col-span-3 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 font-mono text-xs"
                          />
                          <input
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Notes..."
                            className="sm:col-span-6 rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs"
                          />
                          <div className="sm:col-span-12 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingTripId(null)}
                              className="hw-keycap px-3 py-1 font-mono text-[9.5px] uppercase"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="hw-keycap-orange px-4 py-1 font-mono text-[9.5px] font-bold uppercase"
                            >
                              Save Changes
                            </button>
                          </div>
                        </form>
                      )}
                    </div>

                    {/* Stops list (always shows summary count; expands full editor when opened) */}
                    <div className="divide-y divide-[#18191B]/10">
                      {trip.items.length > 0 ? (
                        trip.items.map((item) => (
                          <div key={item.id} className="grid grid-cols-12 gap-3 px-4 py-3 items-center">
                            <span className="col-span-3 sm:col-span-2 font-mono text-[10px] font-semibold uppercase text-[#2D6485] tabular-nums">
                              DAY {String(item.dayNumber).padStart(2, "0")}
                            </span>
                            <div className="col-span-6 sm:col-span-7 min-w-0">
                              <p className="text-sm font-semibold text-[#18191B] truncate">{item.title}</p>
                              <p className="text-xs text-[#5A5851] truncate">
                                {[item.location, item.notes].filter(Boolean).join(" — ") || "Stop details"}
                              </p>
                            </div>
                            <span className="col-span-2 text-right font-mono text-xs text-[#5A5851] tabular-nums">
                              {typeof item.expense === "number" ? `${item.expense}` : ""}
                            </span>
                            <div className="col-span-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => void deleteStop(trip.id, item.id)}
                                className="p-1 text-[#8E8A80] hover:text-[#FF4F17]"
                                title="Delete stop"
                                aria-label="Delete stop"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      ) : !isOpen ? (
                        <button
                          type="button"
                          onClick={() => setOpenTripId(trip.id)}
                          className="w-full px-4 py-3.5 text-left font-mono text-[10px] uppercase text-[#2D6485] hover:bg-[#EFECE4]/60"
                        >
                          {"//"} CLICK OPEN TO ADD STOPS, EXPENSES &amp; NOTES →
                        </button>
                      ) : null}

                      {/* Add Itinerary Stop Form (when open) */}
                      {isOpen && (
                        <form
                          onSubmit={(e) => void addStop(e, trip.id)}
                          className="bg-[#FAF8F2] p-4 space-y-2.5"
                        >
                          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#2D6485]">
                            + Add Itinerary Stop
                          </p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                            <input
                              type="number"
                              min={1}
                              value={stopDay}
                              onChange={(e) => setStopDay(e.target.value)}
                              className="sm:col-span-2 rounded-[5px] border border-[#18191B]/15 bg-white px-2.5 py-1.5 font-mono text-xs"
                              placeholder="Day"
                              aria-label="Day number"
                            />
                            <input
                              value={stopTitle}
                              onChange={(e) => setStopTitle(e.target.value)}
                              placeholder="Stop title (e.g. Dashashwamedh Ghat Aarti)"
                              className="sm:col-span-6 rounded-[5px] border border-[#18191B]/15 bg-white px-2.5 py-1.5 text-xs"
                              required
                            />
                            <input
                              type="number"
                              min={0}
                              value={stopExpense}
                              onChange={(e) => setStopExpense(e.target.value)}
                              placeholder="Cost"
                              className="sm:col-span-4 rounded-[5px] border border-[#18191B]/15 bg-white px-2.5 py-1.5 font-mono text-xs"
                            />
                            <input
                              value={stopLoc}
                              onChange={(e) => setStopLoc(e.target.value)}
                              placeholder="Location"
                              className="sm:col-span-5 rounded-[5px] border border-[#18191B]/15 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              value={stopNotes}
                              onChange={(e) => setStopNotes(e.target.value)}
                              placeholder="Notes / timings..."
                              className="sm:col-span-5 rounded-[5px] border border-[#18191B]/15 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <button
                              type="submit"
                              className="sm:col-span-2 hw-keycap-orange py-1.5 font-mono text-[9.5px] font-bold uppercase"
                            >
                              Add
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Saved Pins */}
        <aside className="lg:col-span-4 hw-module p-4 space-y-3 h-fit">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
              {"//"} SAVED PINS ({snapshot.savedPlaces.length})
            </span>
            <button
              type="button"
              onClick={() => setShowAddPin((v) => !v)}
              className="hw-keycap inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase"
            >
              <Plus className="h-3 w-3 text-[#2D6485]" /> {showAddPin ? "Close" : "Pin"}
            </button>
          </div>

          {showAddPin && (
            <form onSubmit={addPin} className="hw-well p-3 space-y-2">
              <input
                value={pinName}
                onChange={(e) => setPinName(e.target.value)}
                placeholder="Place name"
                className="w-full rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={pinCountry}
                  onChange={(e) => setPinCountry(e.target.value)}
                  placeholder="City / Country"
                  className="rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs"
                />
                <input
                  value={pinCategory}
                  onChange={(e) => setPinCategory(e.target.value)}
                  placeholder="Category"
                  className="rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs"
                />
              </div>
              <input
                value={pinNotes}
                onChange={(e) => setPinNotes(e.target.value)}
                placeholder="Short note..."
                className="w-full rounded-[5px] border border-[#18191B]/15 bg-[#FAF8F2] px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="hw-keycap-orange w-full py-1.5 font-mono text-[9.5px] font-bold uppercase"
              >
                Save Pin
              </button>
            </form>
          )}

          <div className="hw-well p-2.5 space-y-2">
            {snapshot.savedPlaces.length === 0 ? (
              <p className="py-10 text-center font-mono text-[10px] uppercase text-[#7E7B73]">
                {"//"} NO PINS SAVED
              </p>
            ) : (
              snapshot.savedPlaces.map((pl) => (
                <div key={pl.id} className="hw-ticket p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-sm text-[#18191B]">
                      <MapPin className="h-3.5 w-3.5 text-[#2D6485] shrink-0" />
                      {pl.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void togglePin(pl.id)}
                        className={`font-mono text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-[3px] border ${
                          pl.visited
                            ? "bg-[#4E7A45]/15 text-[#4E7A45] border-[#4E7A45]/30"
                            : "bg-[#2D6485]/15 text-[#2D6485] border-[#2D6485]/30"
                        }`}
                      >
                        {pl.visited ? "Visited" : "Saved"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deletePin(pl.id)}
                        className="p-1 text-[#FF4F17] hover:opacity-75"
                        title="Delete pin"
                        aria-label="Delete pin"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#7E7B73]">
                    {pl.country} · {pl.category}
                  </p>
                  {pl.notes && <p className="text-xs text-[#5A5851]">{pl.notes}</p>}
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
