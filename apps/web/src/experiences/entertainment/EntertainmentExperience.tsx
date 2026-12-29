"use client";

import React, { useState } from "react";
import { Plus, Search, Star, Tv } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import type { WatchStatus } from "@/types/dayspace";

const STATUS_TABS: { id: "ALL" | WatchStatus; label: string }[] = [
  { id: "ALL", label: "All" },
  { id: "WATCHING", label: "Watching" },
  { id: "WANT_TO_WATCH", label: "Queue" },
  { id: "COMPLETED", label: "Seen" },
  { id: "ON_HOLD", label: "Paused" },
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
  const [searched, setSearched] = useState(false);

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#9A9890]">
        {"//"} TUNING CRT-07 MONITOR...
      </div>
    );
  }

  const list = snapshot.watchlist.filter((w) => (filter === "ALL" ? true : w.status === filter));
  const spotlight = snapshot.watchlist.find((w) => w.status === "WATCHING") ?? snapshot.watchlist[0];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearched(true);
    const res = await fetch(`/api/v1/entertainment/search?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = (await res.json()) as { results: SearchItem[] };
      setResults(data.results);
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
    toast(`Queued "${item.title}"`);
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
    toast(`Episode ${nextEp} logged`);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5 text-[#ECEAE3]">
      {/* CRT Monitor Bezel */}
      <header className="hw-module-dark p-4 sm:p-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7 hw-well-dark p-5 space-y-2">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E03E3E]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#E03E3E", color: "#E03E3E" }}
            />
            CRT-07 // SCREENING MONITOR · TMDB LIVE
          </p>
          <h1
            className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#ECEAE3] leading-[1.03]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {spotlight?.title ?? "Cinema & Television"}
          </h1>
          <p className="text-xs sm:text-sm text-[#9A9890] leading-relaxed max-w-xl">
            {spotlight?.overview ??
              "Curate films and series with personal ratings, viewing logs, and episode progress."}
          </p>
        </div>

        <form onSubmit={handleSearch} className="lg:col-span-5 flex flex-col gap-2.5">
          <div className="hw-well-dark flex items-center gap-2.5 px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[#E03E3E] shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH FILMS & SERIES ON TMDB..."
              className="w-full bg-transparent font-mono text-xs text-[#ECEAE3] placeholder:text-[#6A6962] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="hw-keycap-orange py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em]"
          >
            Tune TMDB
          </button>
        </form>
      </header>

      {/* Search Results */}
      {results.length > 0 && (
        <section className="hw-module-dark p-4 sm:p-5 space-y-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A9890] px-1">
            {"//"} TMDB MATCHES ({results.length})
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {results.map((item) => (
              <article key={item.externalId} className="hw-well-dark p-2.5 flex flex-col gap-3">
                <img
                  src={item.posterUrl}
                  alt={item.title}
                  className="aspect-[2/3] w-full object-cover rounded-[4px] border border-white/10"
                />
                <div className="flex flex-1 flex-col justify-between gap-3 px-1">
                  <div>
                    <p className="font-mono text-[9.5px] uppercase tracking-wider text-[#E03E3E]">
                      {item.type} · {item.releaseYear} · ★ {item.ratingAvg}
                    </p>
                    <h3
                      className="mt-1 text-base font-bold text-[#ECEAE3] leading-snug"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {item.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => addToWatchlist(item)}
                    className="hw-keycap-dark inline-flex items-center justify-center gap-1.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                  >
                    <Plus className="h-3 w-3 text-[#E03E3E]" /> Queue
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {searched && results.length === 0 && (
        <p className="hw-well-dark p-6 text-center font-mono text-xs text-[#9A9890]">
          {"//"} NO TMDB MATCHES FOR &ldquo;{query.toUpperCase()}&rdquo;
        </p>
      )}

      {/* Watchlist Rack */}
      <section className="hw-module-dark p-4 sm:p-5 space-y-4">
        <div className="hw-well-dark p-1.5 flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
                filter === t.id ? "hw-keycap-dark text-[#ECEAE3]" : "text-[#9A9890]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="hw-well-dark p-3 space-y-2.5">
          {list.length === 0 ? (
            <p className="py-12 text-center font-mono text-xs uppercase text-[#8E8C84]">
              {"//"} QUEUE EMPTY — SEARCH TMDB ABOVE
            </p>
          ) : (
            list.map((entry) => (
              <div
                key={entry.id}
                className="hw-keycap-dark p-3 flex flex-wrap sm:flex-nowrap items-center gap-4"
              >
                <img
                  src={entry.posterUrl}
                  alt={entry.title}
                  className="h-20 w-14 object-cover shrink-0 rounded-[4px] border border-white/15"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9.5px] uppercase tracking-wider text-[#9A9890]">
                    {entry.type} · {entry.releaseYear}
                  </p>
                  <h3
                    className="text-lg font-bold text-[#ECEAE3] truncate"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {entry.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[#9A9890]">
                    {entry.review || entry.overview}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[#E9A929]">
                    <Star className="h-3 w-3 fill-current" />
                    {entry.userRating ?? entry.ratingAvg}
                  </span>
                  <select
                    value={entry.status}
                    onChange={(e) => updateWatchStatus(entry.id, e.target.value as WatchStatus)}
                    className="hw-well-dark px-2.5 py-1.5 font-mono text-[10px] uppercase text-[#ECEAE3]"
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
                      className="hw-keycap-orange inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] font-bold"
                    >
                      <Tv className="h-3 w-3" /> E{entry.currentEpisode ?? 0} +1
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
