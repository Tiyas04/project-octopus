"use client";

import React, { useState } from "react";
import { Plus, Search, Star, Tv } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import type { WatchStatus } from "@/types/dayspace";

const STATUS_TABS: { id: "ALL" | WatchStatus; label: string }[] = [
  { id: "ALL", label: "All" },
  { id: "WATCHING", label: "Watching" },
  { id: "WANT_TO_WATCH", label: "Watchlist" },
  { id: "COMPLETED", label: "Completed" },
  { id: "ON_HOLD", label: "On Hold" },
  { id: "DROPPED", label: "Dropped" },
];

interface SearchItem {
  provider: "tmdb" | "local";
  externalId: string;
  type: "MOVIE" | "SERIES";
  title: string;
  overview: string;
  releaseYear: number;
  genres: string[];
  ratingAvg: number;
  posterUrl: string;
  backdropAccent: string;
}

export function EntertainmentExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [filter, setFilter] = useState<"ALL" | WatchStatus>("ALL");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchItem[]>([]);
  const [searchMode, setSearchMode] = useState<"live" | "unconfigured" | null>(null);

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-slate-400">Dimming lights...</div>;
  }

  const list = snapshot.watchlist.filter((w) => (filter === "ALL" ? true : w.status === filter));
  const spotlight = snapshot.watchlist.find((w) => w.status === "WATCHING") ?? snapshot.watchlist[0];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/v1/entertainment/search?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = (await res.json()) as { mode: "live" | "unconfigured"; results: SearchItem[] };
      setResults(data.results);
      setSearchMode(data.mode);
    }
  };

  const addToWatchlist = async (item: SearchItem) => {
    await fetch("/api/v1/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...item,
        userRating: null,
        review: "",
        status: "WANT_TO_WATCH",
      }),
    });
    await refresh();
    toast(`Added "${item.title}" to Watchlist`);
  };

  const updateWatchStatus = async (id: string, status: WatchStatus) => {
    const existing = snapshot.watchlist.find((w) => w.id === id);
    if (!existing) return;
    await fetch("/api/v1/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...existing, status }),
    });
    await refresh();
  };

  const bumpEpisode = async (id: string) => {
    const existing = snapshot.watchlist.find((w) => w.id === id);
    if (!existing) return;
    const nextEp = (existing.currentEpisode ?? 0) + 1;
    await fetch("/api/v1/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...existing, currentEpisode: nextEp }),
    });
    await refresh();
    toast(`Logged Episode ${nextEp}`);
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#09090D] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 space-y-8">
        {/* Prestige Cinema Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10">
          <img
            src="/artwork/cinema-noir.svg"
            alt="Cinema lounge"
            className="h-64 sm:h-80 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090D]/95 via-[#09090D]/60 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 max-w-2xl">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-rose-300 ring-1 ring-rose-400/30">
              Entertainment Lounge
            </span>
            <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-medium">
              {spotlight?.title ?? "Entertainment Lounge"}
            </h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              {spotlight?.overview ?? "Search movies and series live via TMDB to curate your personal watchlist."}
            </p>
            {spotlight && (
              <div className="mt-4 flex items-center gap-4 text-xs font-mono text-amber-300">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-current" /> {spotlight.ratingAvg}
                </span>
                <span className="text-slate-300">{spotlight.releaseYear}</span>
                <span className="text-slate-300">{spotlight.genres.join(" · ")}</span>
              </div>
            )}
          </div>
        </section>

        {/* TMDB Discovery Search */}
        <section className="space-y-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-white/12 bg-white/6 px-4 py-2.5">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies & series live via TMDB..."
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-2xl bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-500"
            >
              Discover
            </button>
          </form>

          {results.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-mono text-slate-400">
                Source: {searchMode === "live" ? "TMDB Live API" : "Curated Local Preview (add TMDB keys in .env.local for live search)"}
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((item) => (
                  <div
                    key={item.externalId}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#14141D]"
                  >
                    <img src={item.posterUrl} alt={item.title} className="h-36 w-full object-cover" />
                    <div className="p-4 flex flex-1 flex-col justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-mono uppercase text-rose-300">
                          {item.type} · {item.releaseYear} · ★ {item.ratingAvg}
                        </p>
                        <h3 className="mt-1 font-serif text-lg font-medium">{item.title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-400">{item.overview}</p>
                      </div>
                      <button
                        onClick={() => addToWatchlist(item)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-semibold text-white hover:bg-white/20"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add to Watchlist
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Watchlist Tabs */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setFilter(t.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  filter === t.id
                    ? "bg-rose-600 text-white"
                    : "bg-white/8 text-slate-300 hover:bg-white/15"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {list.map((entry) => (
              <div
                key={entry.id}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#13141C] flex flex-col sm:flex-row"
              >
                <img
                  src={entry.posterUrl}
                  alt={entry.title}
                  className="h-44 sm:h-auto sm:w-40 object-cover shrink-0"
                />
                <div className="flex flex-1 flex-col justify-between p-4 gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {entry.type} · {entry.releaseYear}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-amber-300">
                        <Star className="h-3 w-3 fill-current" />
                        {entry.userRating ?? entry.ratingAvg}
                      </span>
                    </div>
                    <h3 className="mt-1 font-serif text-xl font-medium text-white">{entry.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">{entry.review || entry.overview}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={entry.status}
                      onChange={(e) => updateWatchStatus(entry.id, e.target.value as WatchStatus)}
                      className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs text-slate-200"
                    >
                      {STATUS_TABS.filter((t) => t.id !== "ALL").map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    {entry.type === "SERIES" && (
                      <button
                        onClick={() => bumpEpisode(entry.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-200 hover:bg-rose-500/30"
                      >
                        <Tv className="h-3.5 w-3.5" />
                        S{entry.currentSeason ?? 1}·E{entry.currentEpisode ?? 0} +1
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
