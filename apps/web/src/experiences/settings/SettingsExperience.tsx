"use client";

import React from "react";
import { Lock } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import type { PrivacyPermissionDTO } from "@/types/dayspace";

const PRIVACY_TOGGLES: { key: keyof PrivacyPermissionDTO; label: string; desc: string }[] = [
  {
    key: "allowAITasksRead",
    label: "Allow AI to read Tasks & Events",
    desc: "Used for daily planning suggestions and task breakdowns.",
  },
  {
    key: "allowAIMediaRead",
    label: "Allow AI to read Watchlist & Reading Shelf",
    desc: "Used for movie, series, and book recommendations.",
  },
  {
    key: "allowAIJournalRead",
    label: "Allow AI to read Private Journal",
    desc: "Off by default. Turn on only if you want journal summaries.",
  },
  {
    key: "allowAIPhotosRead",
    label: "Allow AI to read Memory Vault metadata",
    desc: "Off by default. Protects personal photographs and locations.",
  },
  {
    key: "allowAINotesRead",
    label: "Allow AI to read Personal Notes",
    desc: "Off by default.",
  },
  {
    key: "allowPublicProfile",
    label: "Enable Public Profile",
    desc: "Keep off for private-by-default personal Life OS.",
  },
];

export function SettingsExperience() {
  const { snapshot, providers, loading, refresh, toast } = useDayspace();

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} LOADING SYS-00 CONTROL MATRIX...
      </div>
    );
  }

  const togglePrivacy = async (key: keyof PrivacyPermissionDTO) => {
    const nextValue = !snapshot.privacy[key];
    await fetch("/api/v1/privacy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: nextValue }),
    });
    await refresh();
    toast("Switch toggled");
  };

  const liveCount = providers.filter((p) => p.mode === "live").length;

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Header Module */}
      <header className="hw-module p-4 sm:p-5 space-y-1.5">
        <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
          <span
            className="hw-led h-2 w-2"
            style={{ backgroundColor: "#FF4F17", color: "#FF4F17" }}
          />
          <span>SYS-00 // CONTROL MATRIX &amp; DIAGNOSTICS</span>
        </div>
        <h1
          className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Settings, Privacy &amp; Keys
        </h1>
        <p className="text-sm text-[#5A5851]">
          All secrets live server-side inside{" "}
          <code className="hw-well px-1.5 py-0.5 font-mono text-xs text-[#18191B]">.env</code>{" "}
          and are never bundled or exposed to the browser.
        </p>
      </header>

      {/* Profile OLED Bar */}
      <section className="hw-module p-3.5">
        <div className="hw-lcd p-4 sm:p-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#7DA898]">
              OPERATOR
            </p>
            <p
              className="mt-1 text-2xl font-bold text-[#F2FBF7]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {snapshot.profile.displayName}
            </p>
          </div>
          <div className="sm:border-l sm:border-[#2CE0A0]/20 sm:pl-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#7DA898]">
              TIMEZONE
            </p>
            <p className="mt-1.5 font-mono text-sm text-[#2CE0A0]">{snapshot.profile.timezone}</p>
          </div>
          <div className="sm:border-l sm:border-[#2CE0A0]/20 sm:pl-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#7DA898]">
              DEFAULT AI
            </p>
            <p className="mt-1.5 font-mono text-sm uppercase text-[#F2FBF7]">
              {snapshot.profile.preferredAIProvider}
            </p>
          </div>
        </div>
      </section>

      {/* Privacy Rocker Switch Bank */}
      <section className="hw-module p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
          <span>{"//"} PRIVACY &amp; AI CONTEXT SWITCHES</span>
          <span className="hw-screw" />
        </div>

        <div className="hw-well p-3 space-y-2">
          {PRIVACY_TOGGLES.map((item) => {
            const enabled = snapshot.privacy[item.key];
            return (
              <div
                key={item.key}
                className="hw-ticket flex items-center justify-between gap-4 px-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-[#18191B]">{item.label}</p>
                  <p className="text-xs text-[#5A5851]">{item.desc}</p>
                </div>
                <button
                  onClick={() => togglePrivacy(item.key)}
                  role="switch"
                  aria-checked={enabled}
                  className={`relative h-7 w-14 shrink-0 rounded-[6px] border transition ${
                    enabled
                      ? "border-[#18191B] bg-[#18191B]"
                      : "border-[#18191B]/25 bg-[#DDDAD2]"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4.5 w-5 rounded-[4px] transition-all flex items-center justify-center ${
                      enabled
                        ? "left-[30px] bg-[#2CE0A0] shadow-[0_0_8px_rgba(44,224,160,0.6)]"
                        : "left-1 bg-[#F6F5F0] shadow-[0_1px_0_#A39F95]"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Provider Diagnostics Matrix */}
      <section className="hw-module p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
            {"//"} PROVIDER READINESS ({liveCount}/{providers.length} LIVE)
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#5A5851]">
            <Lock className="h-3 w-3" /> SERVER-VERIFIED · ZERO KEYS EXPOSED
          </span>
        </div>

        <div className="hw-well p-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {providers.map((p) => (
            <div
              key={p.id}
              className="hw-ticket px-4 py-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#18191B]">{p.label}</p>
                  <span className="rounded-[3px] bg-[#EAE6DC] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#5A5851]">
                    {p.priority}
                  </span>
                </div>
                <p className="text-xs text-[#5A5851] mt-0.5">{p.module}</p>
                <p className="mt-1.5 font-mono text-[9.5px] text-[#7E7B73] truncate">
                  {p.envKeys.join(", ")}
                </p>
              </div>
              <span
                className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.12em]"
                style={{ color: p.mode === "live" ? "#2E855E" : "#FF4F17" }}
              >
                <span
                  className="hw-led h-2 w-2"
                  style={{
                    backgroundColor: p.mode === "live" ? "#2CE0A0" : "#FF4F17",
                    color: p.mode === "live" ? "#2CE0A0" : "#FF4F17",
                  }}
                />
                {p.mode}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
