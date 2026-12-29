"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ProviderStatus } from "@/server/env";
import type { DayspaceSnapshot } from "@/types/dayspace";

interface ToastItem {
  id: string;
  message: string;
  tone?: "success" | "info" | "error";
}

interface DayspaceContextValue {
  snapshot: DayspaceSnapshot | null;
  providers: ProviderStatus[];
  loading: boolean;
  error: string | null;
  isDemo: boolean;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  refresh: () => Promise<void>;
  toast: (message: string, tone?: ToastItem["tone"]) => void;
  setSnapshot: React.Dispatch<React.SetStateAction<DayspaceSnapshot | null>>;
}

const DayspaceContext = createContext<DayspaceContextValue | null>(null);

export function DayspaceProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<DayspaceSnapshot | null>(null);
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, tone: ToastItem["tone"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/snapshot", { cache: "no-store" });
      if (res.status === 401) {
        setLoading(false);
        return;
      }
      if (!res.ok) throw new Error("Failed to load workspace data");
      const data = (await res.json()) as {
        user: { isDemo: boolean };
        providers: ProviderStatus[];
        snapshot: DayspaceSnapshot;
      };
      setSnapshot(data.snapshot);
      setProviders(data.providers);
      setIsDemo(Boolean(data.user.isDemo));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load DAYSPACE");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      (window.location.pathname.startsWith("/sign-in") ||
        window.location.pathname.startsWith("/sign-up"))
    ) {
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/v1/snapshot", { cache: "no-store" });
        if (res.status === 401) {
          if (active) setLoading(false);
          return;
        }
        if (!res.ok) throw new Error("Failed to load workspace data");
        const data = (await res.json()) as {
          user: { isDemo: boolean };
          providers: ProviderStatus[];
          snapshot: DayspaceSnapshot;
        };
        if (!active) return;
        setSnapshot(data.snapshot);
        setProviders(data.providers);
        setIsDemo(Boolean(data.user.isDemo));
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load DAYSPACE");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <DayspaceContext.Provider
      value={{
        snapshot,
        providers,
        loading,
        error,
        isDemo,
        commandOpen,
        setCommandOpen,
        refresh,
        toast,
        setSnapshot,
      }}
    >
      {children}
      {/* Global Toast Stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={
              t.tone === "error"
                ? "pointer-events-auto rounded-xl border border-rose-500/30 bg-rose-950/95 px-4 py-2.5 text-sm font-medium text-rose-50 shadow-xl backdrop-blur-md"
                : t.tone === "info"
                  ? "pointer-events-auto rounded-xl border border-sky-400/30 bg-slate-900/95 px-4 py-2.5 text-sm font-medium text-sky-50 shadow-xl backdrop-blur-md"
                  : "pointer-events-auto rounded-xl border border-emerald-400/25 bg-slate-900/95 px-4 py-2.5 text-sm font-medium text-white shadow-xl backdrop-blur-md"
            }
          >
            {t.message}
          </div>
        ))}
      </div>
    </DayspaceContext.Provider>
  );
}

export function useDayspace(): DayspaceContextValue {
  const ctx = useContext(DayspaceContext);
  if (!ctx) {
    throw new Error("useDayspace must be used inside DayspaceProvider");
  }
  return ctx;
}
