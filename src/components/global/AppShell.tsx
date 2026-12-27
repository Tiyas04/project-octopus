"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { getWorldFromPath, WORLDS, type WorldMeta } from "@/design-system/worlds";
import { cn } from "@/lib/utils";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { WorldIcon } from "@/components/global/WorldIcon";
import { CommandPalette } from "@/components/global/CommandPalette";

const GROUPS: WorldMeta["group"][] = [
  "Core",
  "Expression",
  "Culture & Play",
  "Explore",
  "Companion",
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeWorld = getWorldFromPath(pathname);
  const isDark = activeWorld.theme === "dark";
  const { snapshot, isDemo, setCommandOpen, refresh, toast } = useDayspace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = snapshot?.notifications.filter((n) => !n.read).length ?? 0;

  const markAllRead = async () => {
    await fetch("/api/v1/notifications", { method: "POST" });
    await refresh();
    toast("All notifications marked read", "info");
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <Link
        href="/home"
        onClick={() => setMobileOpen(false)}
        className={cn(
          "flex items-center gap-3 px-4 py-5 border-b transition-colors",
          isDark ? "border-white/10" : "border-slate-900/8"
        )}
      >
        <img
          src="/brand/dayspace-mark.svg"
          alt="DAYSPACE"
          className="h-9 w-9 shrink-0 rounded-xl shadow-sm"
        />
        <div className="min-w-0">
          <p
            className={cn(
              "text-sm font-bold tracking-[0.16em]",
              isDark ? "text-white" : "text-slate-900"
            )}
          >
            DAYSPACE
          </p>
          <p
            className={cn(
              "truncate text-[10px] font-medium uppercase tracking-[0.14em]",
              isDark ? "text-slate-400" : "text-slate-500"
            )}
          >
            One Space · Many Worlds
          </p>
        </div>
      </Link>

      {/* World navigation groups */}
      <nav aria-label="DAYSPACE Worlds" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {GROUPS.map((group) => {
          const items = WORLDS.filter((w) => w.group === group);
          return (
            <div key={group}>
              <p
                className={cn(
                  "px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]",
                  isDark ? "text-slate-500" : "text-slate-400"
                )}
              >
                {group}
              </p>
              <div className="space-y-0.5">
                {items.map((world) => {
                  const isActive = pathname === world.href || pathname.startsWith(`${world.href}/`);
                  return (
                    <Link
                      key={world.id}
                      href={world.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-all",
                        isActive
                          ? isDark
                            ? "bg-white/12 text-white shadow-sm ring-1 ring-white/15"
                            : "bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/8"
                          : isDark
                            ? "text-slate-400 hover:bg-white/6 hover:text-slate-100"
                            : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-105",
                          isActive ? "text-white shadow-xs" : isDark ? "text-slate-400" : "text-slate-500"
                        )}
                        style={isActive ? { backgroundColor: world.accent } : undefined}
                      >
                        <WorldIcon id={world.id} className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate">{world.shortLabel}</span>
                      {world.theme === "dark" && !isActive && (
                        <span
                          className={cn(
                            "ml-auto h-1.5 w-1.5 rounded-full opacity-60",
                            isDark ? "bg-slate-500" : "bg-slate-400"
                          )}
                          title="Dark immersive world"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom account & settings */}
      <div
        className={cn(
          "border-t p-3 space-y-1.5",
          isDark ? "border-white/10" : "border-slate-900/8"
        )}
      >
        <Link
          href="/settings"
          onClick={() => setMobileOpen(false)}
          className={cn(
            "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition",
            pathname === "/settings"
              ? isDark
                ? "bg-white/12 text-white"
                : "bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/8"
              : isDark
                ? "text-slate-400 hover:bg-white/6 hover:text-white"
                : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
          )}
        >
          <Settings className="h-4 w-4" />
          <span>Settings & Keys</span>
        </Link>

        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl px-2.5 py-2",
            isDark ? "bg-white/5" : "bg-slate-900/[0.035]"
          )}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-xs font-bold text-white shadow-sm">
            {(snapshot?.profile.displayName ?? "A").slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "truncate text-xs font-semibold",
                isDark ? "text-slate-100" : "text-slate-900"
              )}
            >
              {snapshot?.profile.displayName ?? "Aarav"}
            </p>
            <p
              className={cn(
                "flex items-center gap-1 truncate text-[10px]",
                isDark ? "text-emerald-400" : "text-emerald-700"
              )}
            >
              <ShieldCheck className="h-3 w-3" />
              {isDemo ? "Private · Demo mode" : "Private · Live"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "min-h-screen flex transition-colors duration-300",
        isDark ? "bg-[#070910] text-slate-100" : "bg-[#F7F4EE] text-slate-900"
      )}
    >
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r transition-colors duration-300",
          isDark
            ? "border-white/10 bg-[#0A0D16]/95 backdrop-blur-xl"
            : "border-slate-900/8 bg-[#F2EDE3]/90 backdrop-blur-xl"
        )}
      >
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={cn(
              "relative z-10 flex w-68 max-w-[82vw] flex-col shadow-2xl",
              isDark ? "bg-[#0A0D16] text-slate-100" : "bg-[#F2EDE3] text-slate-900"
            )}
          >
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 opacity-70 hover:opacity-100"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Adaptive global top bar */}
        <header
          className={cn(
            "sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b px-4 sm:px-6 backdrop-blur-xl transition-colors duration-300",
            isDark
              ? "border-white/10 bg-[#070910]/80"
              : "border-slate-900/8 bg-[#F7F4EE]/80"
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className={cn(
                "rounded-lg p-1.5 lg:hidden",
                isDark ? "text-slate-300 hover:bg-white/10" : "text-slate-700 hover:bg-slate-900/5"
              )}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: activeWorld.accent }}
              />
              <span
                className={cn(
                  "truncate text-sm font-semibold",
                  isDark ? "text-white" : "text-slate-900"
                )}
              >
                {pathname === "/settings" ? "Settings, Privacy & API Keys" : activeWorld.label}
              </span>
              <span
                className={cn(
                  "hidden sm:inline-block rounded-full px-2 py-0.5 text-[10px] font-medium",
                  isDark ? "bg-white/8 text-slate-400" : "bg-slate-900/6 text-slate-500"
                )}
              >
                {pathname === "/settings" ? "System" : activeWorld.mood}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search trigger */}
            <button
              onClick={() => setCommandOpen(true)}
              className={cn(
                "flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition",
                isDark
                  ? "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
                  : "border-slate-900/10 bg-white/80 text-slate-600 hover:bg-white"
              )}
              aria-label="Search DAYSPACE"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search worlds...</span>
              <kbd
                className={cn(
                  "hidden sm:inline rounded px-1.5 py-0.5 font-mono text-[10px]",
                  isDark ? "bg-white/10 text-slate-400" : "bg-slate-100 text-slate-500"
                )}
              >
                ⌘K
              </kbd>
            </button>

            {/* Quick AI pill */}
            <Link
              href="/ai"
              className={cn(
                "hidden sm:flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition",
                isDark
                  ? "bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/25 hover:bg-sky-500/25"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI</span>
            </Link>

            {/* Notifications popover */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className={cn(
                  "relative rounded-xl p-2 transition",
                  isDark
                    ? "text-slate-300 hover:bg-white/10"
                    : "text-slate-600 hover:bg-slate-900/6"
                )}
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Notifications
                      </span>
                      <button
                        onClick={markAllRead}
                        className="text-xs font-medium text-sky-600 hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {(snapshot?.notifications ?? []).map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setNotifOpen(false)}
                          className={cn(
                            "block px-4 py-3 text-left transition hover:bg-slate-50",
                            !n.read && "bg-amber-50/50"
                          )}
                        >
                          <p className="text-sm font-medium text-slate-900">{n.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{n.body}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main world canvas */}
        <main className="flex-1">{children}</main>
      </div>

      <CommandPalette />
    </div>
  );
}
