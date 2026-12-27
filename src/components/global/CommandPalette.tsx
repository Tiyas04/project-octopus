"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { WORLDS } from "@/design-system/worlds";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { WorldIcon } from "@/components/global/WorldIcon";

interface SearchHit {
  id: string;
  module: string;
  title: string;
  subtitle: string;
  href: string;
}

function CommandPaletteDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const router = useRouter();

  useEffect(() => {
    const q = query.trim();
    if (!q) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(q)}`);
        if (!cancelled && res.ok) {
          const data = (await res.json()) as { results: SearchHit[] };
          setHits(data.results);
        }
      } catch {
        if (!cancelled) setHits([]);
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  const qLower = query.trim().toLowerCase();
  const visibleHits = qLower ? hits : [];
  const matchingWorlds = WORLDS.filter(
    (w) =>
      !qLower ||
      w.label.toLowerCase().includes(qLower) ||
      w.tagline.toLowerCase().includes(qLower) ||
      w.group.toLowerCase().includes(qLower)
  );

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global search and command menu"
      className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/60 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a world, or search tasks, books, journal, movies..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-3">
          {visibleHits.length > 0 && (
            <div className="mb-4">
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Personal Records
              </p>
              <div className="space-y-1">
                {visibleHits.map((hit) => (
                  <button
                    key={`${hit.module}-${hit.id}`}
                    onClick={() => navigate(hit.href)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-slate-100"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{hit.title}</p>
                      <p className="text-xs text-slate-500">
                        {hit.module} · {hit.subtitle}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Worlds
            </p>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {matchingWorlds.map((world) => (
                <button
                  key={world.id}
                  onClick={() => navigate(world.href)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-slate-100"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: world.accent }}
                  >
                    <WorldIcon id={world.id} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{world.label}</p>
                    <p className="truncate text-xs text-slate-500">{world.mood}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span>Navigate across all 14 DAYSPACE worlds</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
}

export function CommandPalette() {
  const { commandOpen, setCommandOpen } = useDayspace();
  if (!commandOpen) return null;
  return <CommandPaletteDialog onClose={() => setCommandOpen(false)} />;
}
