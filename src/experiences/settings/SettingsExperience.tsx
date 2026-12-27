"use client";

import React from "react";
import { CheckCircle2, KeyRound, Lock, ShieldCheck, User } from "lucide-react";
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
    return <div className="p-8 text-sm text-slate-500">Loading settings...</div>;
  }

  const togglePrivacy = async (key: keyof PrivacyPermissionDTO) => {
    const nextValue = !snapshot.privacy[key];
    await fetch("/api/v1/privacy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: nextValue }),
    });
    await refresh();
    toast("Privacy preference updated");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-8 space-y-8">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          System Control & Security
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-slate-900">
          Settings, Privacy & API Keys
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          All secrets stay strictly server-side inside <code className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-xs">.env.local</code> (never committed or exposed to browser code).
        </p>
      </div>

      {/* Profile Overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <User className="h-4 w-4 text-slate-500" /> Profile & Locale
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Name</p>
            <p className="font-semibold text-slate-900">{snapshot.profile.displayName}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Timezone (IANA)</p>
            <p className="font-mono font-semibold text-slate-900">{snapshot.profile.timezone}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Preferred AI Provider</p>
            <p className="font-mono uppercase font-semibold text-slate-900">
              {snapshot.profile.preferredAIProvider}
            </p>
          </div>
        </div>
      </section>

      {/* AI & Privacy Permissions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <ShieldCheck className="h-4 w-4 text-emerald-600" /> Privacy & AI Context Permissions
        </h2>
        <div className="divide-y divide-slate-100">
          {PRIVACY_TOGGLES.map((item) => {
            const enabled = snapshot.privacy[item.key];
            return (
              <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <button
                  onClick={() => togglePrivacy(item.key)}
                  role="switch"
                  aria-checked={enabled}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    enabled ? "bg-emerald-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                      enabled ? "left-5.5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Provider Environment Status */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <KeyRound className="h-4 w-4 text-amber-600" /> Environment Provider Readiness
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600">
            <Lock className="h-3 w-3" /> Server-verified · Zero keys exposed
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {providers.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 flex items-start justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">{p.label}</p>
                  <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                    {p.priority}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{p.module}</p>
                <p className="mt-2 font-mono text-[10px] text-slate-400">
                  {p.envKeys.join(", ")}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                  p.mode === "live"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {p.mode === "live" && <CheckCircle2 className="h-3 w-3" />}
                {p.mode}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
