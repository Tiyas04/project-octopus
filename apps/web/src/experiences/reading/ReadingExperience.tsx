"use client";

import React, { useState } from "react";
import { Plus, Quote, Search } from "lucide-react";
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
  const [searched, setSearched] = useState(false);

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} OPENING LIB-09 CARD CATALOGUE...
      </div>
    );
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearched(true);
    const res = await fetch(`/api/v1/reading/search?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = (await res.json()) as { results: BookHit[] };
      setHits(data.results);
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
    toast(`Catalogued "${hit.title}"`);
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
    toast(nextStatus === "COMPLETED" ? "Book completed" : `+${delta} pages logged`);
  };

  const allQuotes = snapshot.books.flatMap((b) =>
    b.quotes.map((text) => ({ text, title: b.title, author: b.authors.join(", ") }))
  );

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Header Module */}
      <header className="hw-module p-4 sm:p-5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#7C5332", color: "#7C5332" }}
            />
            <span>LIB-09 // CARD CATALOGUE · OPEN LIBRARY</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Reading Room
          </h1>
        </div>

        <form onSubmit={handleSearch} className="lg:col-span-6 flex items-center gap-2.5">
          <div className="hw-well flex-1 flex items-center gap-2.5 px-3 py-2">
            <Search className="h-4 w-4 text-[#7C5332] shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Open Library by title or author..."
              className="w-full bg-transparent text-sm text-[#18191B] placeholder:text-[#7E7B73] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="hw-keycap-orange px-5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
          >
            Find
          </button>
        </form>
      </header>

      {/* Search Results */}
      {hits.length > 0 && (
        <section className="hw-module p-4 space-y-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851] px-1">
            {"//"} CATALOGUE MATCHES ({hits.length})
          </p>
          <div className="hw-well p-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {hits.map((hit) => (
              <div key={hit.externalId} className="hw-ticket p-4 flex flex-col justify-between gap-4">
                <div>
                  <span
                    className="block h-1.5 w-10 rounded-[2px] mb-3"
                    style={{ backgroundColor: hit.coverAccent }}
                  />
                  <h3 className="font-serif text-lg leading-snug line-clamp-2 text-[#18191B]">
                    {hit.title}
                  </h3>
                  <p className="text-xs text-[#5A5851] mt-1">{hit.authors.join(", ")}</p>
                  <p className="font-mono text-[10px] text-[#7E7B73] mt-1 tabular-nums">
                    {hit.publishYear || "—"} · {hit.pageCount} pp.
                  </p>
                </div>
                <button
                  onClick={() => addBook(hit)}
                  className="hw-keycap inline-flex items-center justify-center gap-1.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                >
                  <Plus className="h-3 w-3 text-[#FF4F17]" /> Shelve
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {searched && hits.length === 0 && (
        <p className="hw-well p-6 text-center font-mono text-xs text-[#5A5851]">
          {"//"} NO TITLES FOUND FOR &ldquo;{query.toUpperCase()}&rdquo;
        </p>
      )}

      {/* Personal Shelf Drawer */}
      <section className="hw-module p-4 sm:p-5 space-y-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851] px-1">
          {"//"} PERSONAL SHELF ({snapshot.books.length})
        </p>
        <div className="hw-well p-3">
          {snapshot.books.length === 0 ? (
            <p className="py-12 text-center font-mono text-xs uppercase text-[#7E7B73]">
              {"//"} SEARCH OPEN LIBRARY ABOVE TO SHELVE BOOKS
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {snapshot.books.map((book) => {
                const pct = Math.round((book.currentPage / Math.max(1, book.pageCount)) * 100);
                return (
                  <div key={book.id} className="hw-ticket p-4 flex gap-4">
                    <div
                      className="flex h-36 w-24 shrink-0 flex-col justify-between rounded-[4px] p-3 text-[#F4F1EA] shadow-[inset_2px_0_0_rgba(255,255,255,0.2)]"
                      style={{ backgroundColor: book.coverAccent }}
                    >
                      <span className="font-mono text-[9px] opacity-80">{book.publishYear}</span>
                      <p className="font-serif text-xs leading-tight line-clamp-4">{book.title}</p>
                    </div>
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#7C5332]">
                          {book.status.replaceAll("_", " ")}
                        </p>
                        <h3 className="mt-1 font-serif text-xl text-[#18191B] truncate">
                          {book.title}
                        </h3>
                        <p className="text-xs text-[#5A5851]">{book.authors.join(", ")}</p>
                      </div>
                      <div className="space-y-2 mt-3">
                        <div className="flex justify-between font-mono text-[10px] text-[#5A5851] tabular-nums">
                          <span>
                            PG {book.currentPage} / {book.pageCount}
                          </span>
                          <span className="font-semibold text-[#18191B]">{pct}%</span>
                        </div>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 16 }).map((_, i) => (
                            <span
                              key={i}
                              className="h-2 flex-1 rounded-[1px] border border-[#18191B]/12"
                              style={{
                                backgroundColor:
                                  (i + 1) * (100 / 16) <= pct ? book.coverAccent : "#ECE8DE",
                              }}
                            />
                          ))}
                        </div>
                        {book.status !== "COMPLETED" && (
                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => logPages(book.id, 15)}
                              className="hw-keycap px-3 py-1 font-mono text-[10px] font-semibold"
                            >
                              +15 PP
                            </button>
                            <button
                              onClick={() => logPages(book.id, 30)}
                              className="hw-keycap px-3 py-1 font-mono text-[10px] font-semibold"
                            >
                              +30 PP
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {allQuotes.length > 0 && (
        <section className="hw-module p-4 sm:p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7C5332] px-1">
            <Quote className="h-3.5 w-3.5" /> {"//"} MARGINALIA SLIPS
          </h2>
          <div className="hw-well p-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {allQuotes.map((q, idx) => (
              <blockquote key={idx} className="hw-ticket p-4 font-serif italic text-[#18191B]">
                &ldquo;{q.text}&rdquo;
                <footer className="mt-2 font-mono not-italic text-[9.5px] uppercase tracking-wider text-[#5A5851]">
                  {q.author} — {q.title}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
