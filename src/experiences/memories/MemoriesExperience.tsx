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
    return <div className="p-8 text-sm text-slate-400">Entering Memory Vault...</div>;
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
        caption: "Saved via Memory Vault (connect Cloudinary in .env.local for direct uploads).",
        imageUrl: newArt,
        tags: ["archive"],
      }),
    });
    setNewTitle("");
    setNewLoc("");
    setShowAdd(false);
    await refresh();
    toast("Memory archived");
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#080A0F] text-stone-100">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 space-y-7">
        {/* Cinematic Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10">
          <img
            src="/artwork/memory-coastal.svg"
            alt="Memory Vault hero"
            className="h-64 sm:h-76 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080A0F] via-[#080A0F]/45 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-9">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-300">
              Personal Film & Photography Archive
            </p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
              <h1 className="font-serif text-3xl sm:text-5xl font-medium">Memory Vault</h1>
              <button
                onClick={() => setShowAdd((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
              >
                <Plus className="h-4 w-4" /> Archive Memory
              </button>
            </div>
          </div>
        </section>

        {showAdd && (
          <form
            onSubmit={addMemory}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-2xl border border-white/12 bg-white/5 p-4 backdrop-blur-md"
          >
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Memory title"
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-slate-500"
              required
            />
            <input
              value={newLoc}
              onChange={(e) => setNewLoc(e.target.value)}
              placeholder="Location"
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-slate-500"
            />
            <select
              value={newArt}
              onChange={(e) => setNewArt(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/70 px-3 py-2 text-sm text-white"
            >
              {ARTWORK_PRESETS.map((a) => (
                <option key={a.url} value={a.url}>
                  {a.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300"
            >
              Save Frame
            </button>
          </form>
        )}

        {/* Album & favorite filters */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setAlbumFilter("ALL")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              albumFilter === "ALL"
                ? "bg-white text-slate-950"
                : "bg-white/8 text-slate-300 hover:bg-white/15"
            }`}
          >
            All Frames ({snapshot.photos.length})
          </button>
          {snapshot.albums.map((alb) => (
            <button
              key={alb.id}
              onClick={() => setAlbumFilter(alb.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                albumFilter === alb.id
                  ? "bg-white text-slate-950"
                  : "bg-white/8 text-slate-300 hover:bg-white/15"
              }`}
            >
              {alb.title} · {alb.year}
            </button>
          ))}
          <button
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              favoritesOnly
                ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/40"
                : "bg-white/8 text-slate-300 hover:bg-white/15"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? "fill-current" : ""}`} />
            Favorites
          </button>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <figure
              key={photo.id}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111520]"
            >
              <button
                onClick={() => setLightbox(photo)}
                className="block w-full text-left"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-90" />
                <figcaption className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-serif text-lg font-medium text-white">{photo.title}</p>
                  <p className="mt-0.5 flex items-center gap-3 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-amber-300" /> {photo.locationName}
                    </span>
                    <span className="font-mono text-[11px]">{photo.takenAt}</span>
                  </p>
                </figcaption>
              </button>
              <button
                onClick={() => toggleFav(photo.id)}
                aria-label="Toggle favorite"
                className="absolute right-3 top-3 rounded-full bg-black/55 p-2 text-white backdrop-blur-sm transition hover:bg-black/80"
              >
                <Heart
                  className={`h-4 w-4 ${photo.isFavorite ? "fill-rose-400 text-rose-400" : ""}`}
                />
              </button>
            </figure>
          ))}
        </div>
      </div>

      {/* Lightbox Viewer */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-4xl w-full overflow-hidden rounded-3xl border border-white/15 bg-[#0F131C]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightbox(null)}
              className="absolute right-4 top-4 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox.imageUrl}
              alt={lightbox.title}
              className="max-h-[65vh] w-full object-cover"
            />
            <div className="p-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-medium text-white">{lightbox.title}</h2>
                <p className="mt-1 text-sm text-slate-300">{lightbox.caption}</p>
                <p className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-amber-300" /> {lightbox.locationName}
                  </span>
                  <span>{lightbox.takenAt}</span>
                  {lightbox.camera && (
                    <span className="inline-flex items-center gap-1">
                      <Camera className="h-3.5 w-3.5" /> {lightbox.camera}
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => toggleFav(lightbox.id)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
              >
                <Heart className={`h-4 w-4 ${lightbox.isFavorite ? "fill-rose-400 text-rose-400" : ""}`} />
                {lightbox.isFavorite ? "Favorited" : "Favorite"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
