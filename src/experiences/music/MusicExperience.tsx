"use client";

import React, { useEffect, useState } from "react";
import { Heart, Pause, Play, Search, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import type { MusicTrackDTO } from "@/types/dayspace";

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function MusicExperience() {
  const { snapshot, loading } = useDayspace();
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(42);
  const [query, setQuery] = useState("");
  const [searchHits, setSearchHits] = useState<MusicTrackDTO[] | null>(null);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setElapsed((prev) => (prev >= 240 ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(id);
  }, [playing]);

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-indigo-200">Tuning Music Room...</div>;
  }

  const tracks = searchHits ?? snapshot.tracks;
  const current = tracks[activeIdx] ?? snapshot.tracks[0] ?? null;
  const progressPct = current ? Math.min(100, Math.round((elapsed / current.durationSec) * 100)) : 0;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/v1/music/search?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = (await res.json()) as { results: MusicTrackDTO[] };
      setSearchHits(data.results);
      setActiveIdx(0);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-br from-[#0B0A1A] via-[#13112B] to-[#0A0A14] text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 space-y-8">
        {/* Atmospheric Vinyl Stage */}
        <section className="grid grid-cols-1 gap-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-10 backdrop-blur-xl md:grid-cols-12 items-center">
          <div className="md:col-span-5 flex justify-center">
            <div className="relative h-64 w-64 sm:h-72 sm:w-72 overflow-hidden rounded-full shadow-2xl ring-1 ring-white/15">
              <img
                src="/artwork/music-vinyl.svg"
                alt="Vinyl record player"
                className={`h-full w-full object-cover ${playing && current ? "animate-vinyl" : ""}`}
              />
            </div>
          </div>

          <div className="md:col-span-7 space-y-5">
            {current ? (
              <>
                <div>
                  <span className="inline-flex rounded-full bg-violet-500/20 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-violet-200 ring-1 ring-violet-400/30">
                    {current.mood} · {current.genre}
                  </span>
                  <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-medium text-white">
                    {current.title}
                  </h1>
                  <p className="mt-1 text-base text-slate-300">
                    {current.artist} — <span className="text-slate-400">{current.album}</span>
                  </p>
                </div>

                {/* Scrubber */}
                <div className="space-y-2">
                  <div className="h-1.5 rounded-full bg-white/12 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300 transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-slate-400">
                    <span>{formatSec(elapsed)}</span>
                    <span>{formatSec(current.durationSec)}</span>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => setActiveIdx((i) => (i - 1 + tracks.length) % tracks.length)}
                    className="rounded-full p-2.5 text-slate-300 hover:bg-white/10"
                    aria-label="Previous track"
                  >
                    <SkipBack className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setPlaying((p) => !p)}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-950 shadow-xl transition hover:scale-105"
                    aria-label={playing ? "Pause" : "Play"}
                  >
                    {playing ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
                  </button>
                  <button
                    onClick={() => setActiveIdx((i) => (i + 1) % tracks.length)}
                    className="rounded-full p-2.5 text-slate-300 hover:bg-white/10"
                    aria-label="Next track"
                  >
                    <SkipForward className="h-5 w-5" />
                  </button>
                  <div className="ml-auto hidden sm:flex items-center gap-2 text-xs text-slate-400">
                    <Volume2 className="h-4 w-4" />
                    <span>Live Jamendo search ready</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <span className="inline-flex rounded-full bg-violet-500/20 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-violet-200">
                  Music Room
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-white">
                  Search live music via Jamendo
                </h1>
                <p className="text-sm text-slate-300">
                  Search below to discover real tracks from your connected Jamendo API.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex gap-2.5">
          <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-white/12 bg-white/6 px-4 py-2.5">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tracks, artists, or moods (Jamendo key optional in .env.local)..."
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-2xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Search
          </button>
        </form>

        {/* Tracks + Playlists */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300 px-1 mb-3">
              Queue
            </h2>
            {tracks.map((track, idx) => (
              <button
                key={track.id}
                onClick={() => {
                  setActiveIdx(idx);
                  setElapsed(0);
                  setPlaying(true);
                }}
                className={`flex w-full items-center gap-4 rounded-2xl p-3 text-left transition ${
                  idx === activeIdx
                    ? "bg-white/12 ring-1 ring-violet-400/40"
                    : "bg-white/[0.03] hover:bg-white/[0.08]"
                }`}
              >
                <img
                  src={track.artworkUrl}
                  alt={track.title}
                  className="h-12 w-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{track.title}</p>
                  <p className="truncate text-xs text-slate-400">
                    {track.artist} · {track.mood}
                  </p>
                </div>
                <Heart
                  className={`h-4 w-4 shrink-0 ${track.isFavorite ? "fill-rose-400 text-rose-400" : "text-slate-600"}`}
                />
                <span className="font-mono text-xs text-slate-400">{formatSec(track.durationSec)}</span>
              </button>
            ))}
          </div>

          <aside className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300 px-1 mb-3">
              Playlists
            </h2>
            {snapshot.playlists.map((pl) => (
              <div key={pl.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 space-y-1">
                <p className="text-sm font-semibold text-white">{pl.title}</p>
                <p className="text-xs text-slate-400">{pl.description}</p>
                <p className="pt-2 font-mono text-[10px] uppercase text-violet-300">
                  {pl.mood} · {pl.trackIds.length} tracks
                </p>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}
