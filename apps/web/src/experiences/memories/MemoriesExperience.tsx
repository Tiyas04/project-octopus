"use client";

import React, { useState } from "react";
import { Camera, Heart, MapPin, Plus, X } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import type { MemoryPhotoDTO } from "@/types/dayspace";

const ARTWORK_PRESETS = [
  { label: "Golden Coast", url: "/artwork/memory-coastal.svg" },
  { label: "Festival Lanterns", url: "/artwork/memory-lanterns.svg" },
  { label: "June Meadow", url: "/artwork/memory-meadow.svg" },
  { label: "Alpine Pass", url: "/artwork/travel-alps.svg" },
];

export function MemoriesExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [albumFilter, setAlbumFilter] = useState<string>("ALL");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [lightbox, setLightbox] = useState<MemoryPhotoDTO | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newLoc, setNewLoc] = useState("");
  const [newArt, setNewArt] = useState(ARTWORK_PRESETS[0].url);

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#9A9890]">
        {"//"} WARMING UP FLM-06 DARKROOM BOX...
      </div>
    );
  }

  const photos = snapshot.photos.filter((p) => {
    if (favoritesOnly && !p.isFavorite) return false;
    if (albumFilter !== "ALL" && p.albumId !== albumFilter) return false;
    return true;
  });

  const toggleFav = async (photoId: string) => {
    await fetch("/api/v1/memories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId }),
    });
    await refresh();
    if (lightbox?.id === photoId) {
      setLightbox({ ...lightbox, isFavorite: !lightbox.isFavorite });
    }
  };

  const addMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await fetch("/api/v1/memories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        locationName: newLoc || "Personal Archive",
        caption: "Archived in Memory Vault.",
        imageUrl: newArt,
        tags: ["archive"],
      }),
    });
    setNewTitle("");
    setNewLoc("");
    setShowAdd(false);
    await refresh();
    toast("Frame loaded into roll");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5 text-[#ECEAE3]">
      {/* Darkroom Header */}
      <header className="hw-module-dark p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A9890]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#E9A929", color: "#E9A929" }}
            />
            <span>FLM-06 // 35MM DARKROOM BOX ({snapshot.photos.length} FRAMES)</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#ECEAE3]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Memory Vault
          </h1>
        </div>

        <button
          onClick={() => setShowAdd((v) => !v)}
          className="hw-keycap-orange inline-flex items-center gap-2 px-4 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
        >
          <Plus className="h-3.5 w-3.5" /> {showAdd ? "Close Tray" : "Archive Frame"}
        </button>
      </header>

      {showAdd && (
        <form
          onSubmit={addMemory}
          className="hw-module-dark p-4 grid grid-cols-1 gap-3 sm:grid-cols-12 items-center"
        >
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Frame title..."
            className="sm:col-span-4 hw-well-dark px-3 py-2 text-sm text-[#ECEAE3] placeholder:text-[#6A6962] focus:outline-none"
            required
          />
          <input
            value={newLoc}
            onChange={(e) => setNewLoc(e.target.value)}
            placeholder="Location..."
            className="sm:col-span-3 hw-well-dark px-3 py-2 text-sm text-[#ECEAE3] placeholder:text-[#6A6962] focus:outline-none"
          />
          <select
            value={newArt}
            onChange={(e) => setNewArt(e.target.value)}
            className="sm:col-span-3 hw-keycap-dark px-3 py-2 font-mono text-xs text-[#ECEAE3]"
          >
            {ARTWORK_PRESETS.map((a) => (
              <option key={a.url} value={a.url}>
                {a.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="sm:col-span-2 hw-keycap-orange py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
          >
            Save
          </button>
        </form>
      )}

      {/* Filter Bar */}
      <div className="hw-well-dark p-1.5 flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => setAlbumFilter("ALL")}
          className={`px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
            albumFilter === "ALL" ? "hw-keycap-dark text-[#ECEAE3]" : "text-[#9A9890]"
          }`}
        >
          All ({snapshot.photos.length})
        </button>
        {snapshot.albums.map((alb) => (
          <button
            key={alb.id}
            onClick={() => setAlbumFilter(alb.id)}
            className={`px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
              albumFilter === alb.id ? "hw-keycap-dark text-[#ECEAE3]" : "text-[#9A9890]"
            }`}
          >
            {alb.title}
          </button>
        ))}
        <button
          onClick={() => setFavoritesOnly((v) => !v)}
          className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
            favoritesOnly ? "hw-keycap-orange" : "text-[#9A9890] hover:text-[#ECEAE3]"
          }`}
        >
          <Heart className={`h-3 w-3 ${favoritesOnly ? "fill-current" : ""}`} /> Favs
        </button>
      </div>

      {/* Contact Sheet Grid */}
      <section className="hw-module-dark p-4 sm:p-5">
        {photos.length === 0 ? (
          <div className="hw-well-dark py-16 text-center space-y-2">
            <Camera className="mx-auto h-5 w-5 text-[#E9A929]" />
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#9A9890]">
              {"//"} EMPTY ROLL — ARCHIVE FIRST FRAME ABOVE
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo, idx) => (
              <figure key={photo.id} className="hw-well-dark p-2.5 group space-y-2.5">
                {/* Decorative film sprockets */}
                <div className="flex justify-between px-1">
                  {Array.from({ length: 8 }).map((_, s) => (
                    <span key={s} className="h-1.5 w-2.5 rounded-[1px] bg-white/10" />
                  ))}
                </div>
                <div className="relative overflow-hidden rounded-[4px] border border-white/12">
                  <button onClick={() => setLightbox(photo)} className="block w-full">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                  <button
                    onClick={() => toggleFav(photo.id)}
                    aria-label="Toggle favorite"
                    className="hw-keycap-dark absolute right-2.5 top-2.5 p-1.5"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        photo.isFavorite ? "fill-[#E9A929] text-[#E9A929]" : "text-[#ECEAE3]"
                      }`}
                    />
                  </button>
                </div>
                <figcaption className="flex items-baseline justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <p
                      className="text-sm font-semibold text-[#ECEAE3] truncate"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {photo.title}
                    </p>
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#8E8C84]">
                      {photo.locationName} · {photo.takenAt}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-[#E9A929] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}A
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
          onClick={() => setLightbox(null)}
        >
          <div
            className="hw-module-dark relative max-w-4xl w-full p-4 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightbox(null)}
              className="hw-keycap-dark absolute right-6 top-6 z-10 p-2"
              aria-label="Close lightbox"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="hw-well-dark p-2">
              <img
                src={lightbox.imageUrl}
                alt={lightbox.title}
                className="max-h-[68vh] w-full object-cover rounded-[4px]"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div>
                <h2
                  className="text-2xl font-bold text-[#ECEAE3]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {lightbox.title}
                </h2>
                <p className="mt-1 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A9890]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#E9A929]" /> {lightbox.locationName}
                  </span>
                  <span>{lightbox.takenAt}</span>
                </p>
              </div>
              <button
                onClick={() => toggleFav(lightbox.id)}
                className={lightbox.isFavorite ? "hw-keycap-orange px-4 py-2 font-mono text-[10px] font-bold uppercase" : "hw-keycap-dark px-4 py-2 font-mono text-[10px] uppercase"}
              >
                {lightbox.isFavorite ? "Favorited ★" : "Favorite"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
