"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";
import { WORLDS } from "@/design-system/worlds";
import { useDayspace } from "@/components/global/DayspaceProvider";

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
      w.code.toLowerCase().includes(qLower) ||
      w.tagline.toLowerCase().includes(qLower) ||
      w.group.toLowerCase().includes(qLower) ||
      w.index.includes(qLower)
  );

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Modular Cartridge Rack"
      className="fixed inset-0 z-[90] flex items-start justify-center bg-[#0C0D0F]/72 px-4 pt-16 sm:pt-20 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl hw-module-dark p-3 sm:p-4 text-[#ECEAE3]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Recessed Search Slot */}
        <div className="hw-well-dark flex items-center gap-3 px-4 py-3">
          <span
            className="hw-led h-2 w-2 shrink-0"
            style={{ backgroundColor: "#2CE0A0", color: "#2CE0A0" }}
          />
          <Search className="h-4 w-4 text-[#9A9890] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ENTER UNIT CODE (e.g. TAP-08) OR SEARCH RECORDS..."
            className="w-full bg-transparent font-mono text-xs uppercase tracking-[0.08em] text-[#ECEAE3] placeholder:text-[#6A6962] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="hw-keycap-dark p-1.5"
            aria-label="Close rack"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Records + Cartridge Grid */}
        <div className="mt-3 max-h-[440px] overflow-y-auto ds-scroll-dark space-y-4 pr-1">
          {visibleHits.length > 0 && (
            <div className="space-y-2">
              <p className="px-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#8E8C84]">
                {"//"} Matched Records ({visibleHits.length})
              </p>
              <div className="space-y-1.5">
                {visibleHits.map((hit) => (
                  <button
                    key={`${hit.module}-${hit.id}`}
                    onClick={() => navigate(hit.href)}
                    className="hw-keycap-dark flex w-full items-center justify-between px-3.5 py-2.5 text-left"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#ECEAE3]">{hit.title}</p>
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#9A9890]">
                        {hit.module} · {hit.subtitle}
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#2CE0A0]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="px-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#8E8C84]">
              {"//"} Installed Modules ({matchingWorlds.length})
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {matchingWorlds.map((world) => (
                <button
                  key={world.id}
                  onClick={() => navigate(world.href)}
                  className="hw-keycap-dark group flex flex-col items-start gap-2.5 p-3.5 text-left"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#9A9890] group-hover:text-[#ECEAE3]">
                      {world.code}
                    </span>
                    <span
                      className="hw-led h-2 w-2"
                      style={{ backgroundColor: world.accent, color: world.accent }}
                    />
                  </div>
                  <div>
                    <p
                      className="text-sm font-semibold text-[#ECEAE3]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {world.label}
                    </p>
                    <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#8E8C84]">
                      {world.mood}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Chassis Legend */}
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 px-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#6A6962]">
          <span>DAYSPACE // MODULAR RACK v1.0</span>
          <span>[ESC] EJECT</span>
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
