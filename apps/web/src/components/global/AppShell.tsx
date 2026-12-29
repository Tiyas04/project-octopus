"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Bell, Grid2X2, LayoutGrid, Search, Settings2 } from "lucide-react";
import { getWorldFromPath } from "@/design-system/worlds";
import { cn } from "@/lib/utils";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { CommandPalette } from "@/components/global/CommandPalette";

const QUICK_KEYS = [
  { href: "/planner", label: "CAL", full: "Planner", color: "#3A7AFE" },
  { href: "/tasks", label: "TKT", full: "Tasks", color: "#1F5E5B" },
  { href: "/journal", label: "FOL", full: "Journal", color: "#B8472A" },
  { href: "/music", label: "TAP", full: "Music", color: "#FF7B29" },
  { href: "/ai", label: "AI", full: "AI Unit", color: "#2CE0A0" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeWorld = getWorldFromPath(pathname);
  const isHome = pathname === "/home" || pathname === "/";
  const isSettings = pathname === "/settings";
  const isDark = activeWorld.theme === "dark";
  const { snapshot, setCommandOpen, refresh, toast } = useDayspace();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = snapshot?.notifications.filter((n) => !n.read).length ?? 0;

  const markAllRead = async () => {
    await fetch("/api/v1/notifications", { method: "POST" });
    await refresh();
    toast("Dispatches cleared", "info");
  };

  const unitCode = isSettings ? "SYS-00" : activeWorld.code;
  const unitLabel = isSettings ? "Control Matrix" : activeWorld.label;
  const unitColor = isSettings ? "#FF4F17" : activeWorld.accent;

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col transition-colors duration-300",
        isDark ? "hw-chassis-dark text-[#ECEAE3]" : "hw-chassis text-[#18191B]"
      )}
    >
      {/* Floating Hardware Instrument Top Strip — Zero Sidebar */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-3.5 pointer-events-none">
        <div
          className={cn(
            "pointer-events-auto mx-auto flex h-13 max-w-[1440px] items-center justify-between gap-2.5 px-2.5 sm:px-3.5",
            isDark ? "hw-module-dark" : "hw-module"
          )}
        >
          {/* Left: Return-to-Deck Keycap + Active Unit OLED Tag */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/home"
              className={cn(
                "inline-flex shrink-0 items-center gap-2 px-2.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]",
                isHome
                  ? "hw-keycap-orange"
                  : isDark
                    ? "hw-keycap-dark"
                    : "hw-keycap"
              )}
              title="Back to Spatial Desk Hub"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Deck</span>
            </Link>

            <div
              className={cn(
                "flex min-w-0 items-center gap-2.5 px-3 py-1.5",
                isDark ? "hw-well-dark" : "hw-well"
              )}
            >
              <span
                className="hw-led h-2 w-2 shrink-0"
                style={{ backgroundColor: unitColor, color: unitColor }}
              />
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.12em] shrink-0">
                {unitCode}
              </span>
              <span
                className={cn(
                  "hidden md:inline text-[11px] font-mono opacity-45"
                )}
              >
                {"//"}
              </span>
              <span
                className={cn(
                  "hidden md:inline truncate text-xs font-medium",
                  isDark ? "text-[#D4D2C9]" : "text-[#3C3B36]"
                )}
              >
                {unitLabel}
              </span>
            </div>
          </div>

          {/* Center: Recessed 5-Key Quick Switcher Tray (Desktop) */}
          <nav
            aria-label="Quick unit keys"
            className={cn(
              "hidden lg:flex items-center gap-1 p-1",
              isDark ? "hw-well-dark" : "hw-well"
            )}
          >
            {QUICK_KEYS.map((key) => {
              const active = pathname === key.href || pathname.startsWith(`${key.href}/`);
              return (
                <Link
                  key={key.href}
                  href={key.href}
                  title={key.full}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]",
                    active
                      ? isDark
                        ? "hw-keycap-orange"
                        : "bg-[#18191B] text-[#F4F3EE] rounded-[6px] shadow-[0_1px_0_rgba(255,255,255,0.2)]"
                      : isDark
                        ? "text-[#9E9C94] hover:text-[#ECEAE3] hover:bg-white/5 rounded-[6px]"
                        : "text-[#55544E] hover:text-[#18191B] hover:bg-black/5 rounded-[6px]"
                  )}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: active ? (isDark ? "#FFFFFF" : key.color) : key.color, opacity: active ? 1 : 0.7 }}
                  />
                  {key.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Cartridge Rack (⌘K), SYS Keycap, Bell LED, User Socket */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setCommandOpen(true)}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]",
                isDark ? "hw-keycap-dark" : "hw-keycap"
              )}
              aria-label="Open World Rack & Search"
            >
              <Grid2X2 className="h-3.5 w-3.5 sm:hidden" />
              <Search className="hidden sm:inline h-3.5 w-3.5 opacity-70" />
              <span className="hidden sm:inline">Rack</span>
              <span className="hidden xl:inline opacity-50">⌘K</span>
            </button>

            <Link
              href="/settings"
              title="Settings, Privacy & API Keys"
              className={cn(
                "inline-flex items-center justify-center p-1.5",
                isSettings
                  ? "hw-keycap-orange"
                  : isDark
                    ? "hw-keycap-dark"
                    : "hw-keycap"
              )}
              aria-label="Settings and keys"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </Link>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className={cn(
                  "relative inline-flex items-center justify-center p-1.5",
                  isDark ? "hw-keycap-dark" : "hw-keycap"
                )}
                aria-label="Notifications"
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadCount > 0 && (
                  <span
                    className="hw-led absolute -right-0.5 -top-0.5 h-2 w-2"
                    style={{ backgroundColor: "#FF4F17", color: "#FF4F17" }}
                  />
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 top-11 z-50 w-76 hw-module p-2 text-[#18191B]">
                    <div className="flex items-center justify-between px-2.5 py-2 border-b border-[#18191B]/12">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5851]">
                        Signal Log ({unreadCount})
                      </span>
                      <button
                        onClick={markAllRead}
                        className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FF4F17] hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="mt-1.5 max-h-72 overflow-y-auto ds-scroll space-y-1.5">
                      {(snapshot?.notifications ?? []).length === 0 ? (
                        <p className="py-6 text-center font-mono text-[11px] text-[#5A5851]">
                          {"//"} ALL CHANNELS QUIET
                        </p>
                      ) : (
                        (snapshot?.notifications ?? []).map((n) => (
                          <Link
                            key={n.id}
                            href={n.href}
                            onClick={() => setNotifOpen(false)}
                            className="block hw-ticket px-3 py-2.5 transition hover:bg-white"
                          >
                            <p className="text-xs font-semibold text-[#18191B]">{n.title}</p>
                            <p className="mt-0.5 text-[11px] text-[#5A5851]">{n.body}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div
              className={cn(
                "flex items-center justify-center rounded-full p-0.5",
                isDark ? "hw-well-dark" : "hw-well"
              )}
            >
              <UserButton />
            </div>
          </div>
        </div>
      </header>

      {/* Full-Bleed Workspace Canvas */}
      <main key={pathname} className="flex-1 ds-page-enter">
        {children}
      </main>

      <CommandPalette />
    </div>
  );
}
