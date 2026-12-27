"use client";

import React, { useState } from "react";
import { BookOpen, Plus, Quote, Search } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import type { ReadingStatus } from "@/types/dayspace";

interface BookHit {
  provider: "openlibrary" | "local";
  externalId: string;
  title: string;
  authors: string[];
  publishYear: number;
  pageCount: number;
  coverUrl?: string;
  coverAccent: string;
}

export function ReadingExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<BookHit[]>([]);
  const [sourceMode, setSourceMode] = useState<"live" | "unconfigured" | null>(null);

  if (loading || !snapshot) {
    return <div className="p-8 text-sm text-stone-600">Opening bookshelf...</div>;
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/v1/reading/search?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = (await res.json()) as { mode: "live" | "unconfigured"; results: BookHit[] };
      setHits(data.results);
      setSourceMode(data.mode);
    }
  };

  const addBook = async (hit: BookHit) => {
    await fetch("/api/v1/reading/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...hit,
        currentPage: 0,
        status: "WANT_TO_READ",
        rating: null,
        review: "",
        quotes: [],
        notes: [],
      }),
    });
    await refresh();
    toast(`Shelved "${hit.title}"`);
  };

  const logPages = async (bookId: string, delta: number) => {
    const existing = snapshot.books.find((b) => b.id === bookId);
    if (!existing) return;
    const nextPage = Math.max(0, Math.min(existing.pageCount, existing.currentPage + delta));
    const nextStatus: ReadingStatus =
      nextPage >= existing.pageCount ? "COMPLETED" : "CURRENTLY_READING";
    await fetch("/api/v1/reading/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...existing, currentPage: nextPage, status: nextStatus }),
    });
    await refresh();
    toast(nextStatus === "COMPLETED" ? "Book completed!" : `Logged +${delta} pages`);
  };

  const allQuotes = snapshot.books.flatMap((b) =>
    b.quotes.map((text) => ({ text, title: b.title, author: b.authors.join(", ") }))
  );

  return (
    <div className="paper-surface min-h-[calc(100vh-3.5rem)] text-stone-900">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 space-y-8">
        {/* Sunlit Literary Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-stone-900/10 shadow-sm">
          <img
            src="/artwork/reading-library.svg"
            alt="Sunlit library shelves"
            className="h-52 sm:h-64 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2D2016]/85 via-[#2D2016]/45 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-9 text-stone-50">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-200">
              Open Library Powered · Personal Sanctuary
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-medium">Reading Room</h1>
          </div>
        </section>

        {/* Open Library Search */}
        <section className="space-y-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-stone-300 bg-[#FFFDF9] px-4 py-2.5">
              <Search className="h-4 w-4 text-stone-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Open Library by title or author (no API key needed)..."
                className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-2xl bg-[#7B5639] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#66462E]"
            >
              Find Books
            </button>
          </form>

          {hits.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-mono text-stone-500">
                Source: {sourceMode === "live" ? "Open Library Live" : "Local Literary Shelf"}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {hits.map((hit) => (
                  <div
                    key={hit.externalId}
                    className="flex flex-col justify-between rounded-2xl border border-stone-900/10 bg-[#FFFDF9] p-4 shadow-2xs space-y-3"
                  >
                    <div>
                      <div
                        className="h-2 w-12 rounded-full mb-3"
                        style={{ backgroundColor: hit.coverAccent }}
                      />
                      <h3 className="font-serif text-base font-medium line-clamp-2">{hit.title}</h3>
                      <p className="text-xs text-stone-500 mt-0.5">{hit.authors.join(", ")}</p>
                      <p className="font-mono text-[10px] text-stone-400 mt-1">
                        {hit.publishYear || "—"} · {hit.pageCount} pp.
                      </p>
                    </div>
                    <button
                      onClick={() => addBook(hit)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-stone-300 py-1.5 text-xs font-medium hover:bg-stone-100"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add to Shelf
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Personal Bookshelf */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-stone-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#7B5639]" /> Personal Bookshelf
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {snapshot.books.map((book) => {
              const pct = Math.round((book.currentPage / Math.max(1, book.pageCount)) * 100);
              return (
                <div
                  key={book.id}
                  className="flex gap-4 rounded-2xl border border-stone-900/10 bg-[#FFFDF9] p-5 shadow-xs"
                >
                  {/* Tactile spine cover */}
                  <div
                    className="flex h-36 w-24 shrink-0 flex-col justify-between rounded-lg p-3 text-white shadow-md"
                    style={{ backgroundColor: book.coverAccent }}
                  >
                    <span className="font-mono text-[9px] uppercase opacity-75">
                      {book.publishYear}
                    </span>
                    <p className="font-serif text-xs font-medium leading-tight line-clamp-4">
                      {book.title}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-600">
                        {book.status.replaceAll("_", " ")}
                      </span>
                      <h3 className="mt-1.5 font-serif text-xl font-medium text-stone-900 truncate">
                        {book.title}
                      </h3>
                      <p className="text-xs text-stone-500">{book.authors.join(", ")}</p>
                    </div>

                    <div className="space-y-2 mt-3">
                      <div className="flex justify-between font-mono text-[11px] text-stone-500">
                        <span>
                          {book.currentPage} / {book.pageCount} pp.
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-stone-200 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: book.coverAccent }}
                        />
                      </div>
                      {book.status !== "COMPLETED" && (
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => logPages(book.id, 15)}
                            className="rounded-lg bg-stone-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-stone-800"
                          >
                            +15 pages
                          </button>
                          <button
                            onClick={() => logPages(book.id, 30)}
                            className="rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
                          >
                            +30 pages
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Favorite Quotes */}
        <section className="rounded-2xl border border-stone-900/10 bg-[#F3ECE0] p-6 space-y-4">
          <h2 className="font-serif text-xl font-medium flex items-center gap-2 text-stone-900">
            <Quote className="h-4 w-4 text-[#7B5639]" /> Collected Passages
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {allQuotes.map((q, idx) => (
              <blockquote
                key={idx}
                className="rounded-xl border border-stone-900/6 bg-[#FFFDF9] p-4 font-serif italic text-stone-700"
              >
                &ldquo;{q.text}&rdquo;
                <footer className="mt-2 font-sans not-italic text-xs text-stone-500">
                  — {q.author}, <span className="italic">{q.title}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
