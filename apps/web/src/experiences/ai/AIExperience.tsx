"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, CornerDownLeft, ShieldCheck, X } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";

const SUGGESTIONS = [
  "Add a task to finish my assignment tomorrow",
  "Plan my day",
  "Suggest something to watch tonight",
  "Find the books I haven't finished",
  "Summarize my journal",
];

export function AIExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [input, setInput] = useState("");
  const [provider, setProvider] = useState<"groq" | "gemini">("groq");
  const [sending, setSending] = useState(false);

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#9A9890]">
        {"//"} BOOTING CMD-14 OLED TERMINAL...
      </div>
    );
  }

  const conversation = snapshot.conversations[0];

  const sendMessage = async (text: string) => {
    const msg = text.trim();
    if (!msg || sending) return;
    setSending(true);
    setInput("");
    try {
      const res = await fetch("/api/v1/ai/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: conversation?.id,
          message: msg,
          provider,
        }),
      });
      if (res.ok) {
        await refresh();
      }
    } finally {
      setSending(false);
    }
  };

  const decideAction = async (actionId: string, decision: "confirm" | "reject") => {
    const res = await fetch(`/api/v1/ai/actions/${actionId}/${decision}`, {
      method: "POST",
    });
    if (res.ok) {
      await refresh();
      toast(
        decision === "confirm" ? "Confirmed & executed via backend" : "Proposal dismissed",
        decision === "confirm" ? "success" : "info"
      );
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-5 sm:px-5 sm:py-6 space-y-5 text-[#ECEAE3]">
      {/* Terminal Header Module */}
      <header className="hw-module-dark p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A9890]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#2CE0A0", color: "#2CE0A0" }}
            />
            <span>CMD-14 // PERMISSION-BOUND OLED TERMINAL</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#ECEAE3]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            DAYSPACE AI
          </h1>
        </div>

        <div className="hw-well-dark p-1 flex items-center gap-1">
          {(["groq", "gemini"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setProvider(p)}
              className={`px-4 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] ${
                provider === p
                  ? "bg-[#2CE0A0] text-[#0B0C0E] rounded-[6px]"
                  : "text-[#9A9890] hover:text-[#ECEAE3]"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </header>

      {/* Privacy Gate Strip */}
      <div className="hw-well-dark px-4 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] text-[#9A9890]">
        <span className="inline-flex items-center gap-2.5 flex-wrap">
          <ShieldCheck className="h-3.5 w-3.5 text-[#2CE0A0] shrink-0" />
          <span>
            JRN:{" "}
            <strong className={snapshot.privacy.allowAIJournalRead ? "text-[#2CE0A0]" : "text-[#ECEAE3]/65"}>
              {snapshot.privacy.allowAIJournalRead ? "ALLOW" : "LOCK"}
            </strong>
          </span>
          <span>/</span>
          <span>
            FLM:{" "}
            <strong className={snapshot.privacy.allowAIPhotosRead ? "text-[#2CE0A0]" : "text-[#ECEAE3]/65"}>
              {snapshot.privacy.allowAIPhotosRead ? "ALLOW" : "LOCK"}
            </strong>
          </span>
          <span>/</span>
          <span>
            TKT:{" "}
            <strong className={snapshot.privacy.allowAITasksRead ? "text-[#2CE0A0]" : "text-[#ECEAE3]/65"}>
              {snapshot.privacy.allowAITasksRead ? "ALLOW" : "LOCK"}
            </strong>
          </span>
          <span className="opacity-40">·</span>
          <span>CONFIRM-GATE ACTIVE</span>
        </span>
        <Link href="/settings" className="text-[#2CE0A0] hover:underline">
          SYS-00 ↗
        </Link>
      </div>

      {/* Main OLED Console Screen */}
      <section className="hw-module-dark p-3.5 sm:p-4 space-y-4">
        <div className="hw-lcd p-4 sm:p-6 min-h-[360px] space-y-5">
          {(conversation?.messages ?? []).length === 0 ? (
            <div className="font-mono text-xs text-[#7DA898] space-y-2 py-4">
              <p className="text-[#2CE0A0]">{"//"} SESSION READY — ENGINE: {provider.toUpperCase()}</p>
              <p>Enter a command below or tap a preset keycap.</p>
            </div>
          ) : (
            (conversation?.messages ?? []).map((msg) => (
              <div key={msg.id} className="space-y-2.5 border-b border-[#2CE0A0]/12 pb-4 last:border-b-0 last:pb-0">
                <div className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.2em]">
                  <span className={msg.role === "user" ? "text-[#FF7B29]" : "text-[#2CE0A0]"}>
                    {msg.role === "user" ? "USER ▸" : "UNIT ▸"}
                  </span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-line text-[#E8F5EF] max-w-3xl">
                  {msg.content}
                </p>

                {msg.proposals && msg.proposals.length > 0 && (
                  <div className="pt-2 space-y-2.5 max-w-xl">
                    {msg.proposals.map((prop) => (
                      <div
                        key={prop.id}
                        className="hw-module-dark p-4 space-y-3 border border-[#2CE0A0]/40"
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
                          <span className="text-[#2CE0A0]">{prop.actionType}</span>
                          <span
                            className={
                              prop.status === "CONFIRMED"
                                ? "text-[#2CE0A0]"
                                : prop.status === "REJECTED"
                                  ? "text-[#FF7B72]"
                                  : "text-[#E9A929]"
                            }
                          >
                            [{prop.status}]
                          </span>
                        </div>
                        <p className="text-sm text-[#ECEAE3]">{prop.summary}</p>
                        {prop.status === "PENDING" && (
                          <div className="flex gap-2.5">
                            <button
                              onClick={() => decideAction(prop.id, "confirm")}
                              className="hw-keycap-orange flex-1 inline-flex items-center justify-center gap-1.5 py-2 font-mono text-[10px] font-bold uppercase"
                            >
                              <Check className="h-3.5 w-3.5" /> Confirm
                            </button>
                            <button
                              onClick={() => decideAction(prop.id, "reject")}
                              className="hw-keycap-dark flex-1 inline-flex items-center justify-center gap-1.5 py-2 font-mono text-[10px] font-semibold uppercase"
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
          {sending && (
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#2CE0A0] animate-pulse">
              {"//"} PROCESSING SAFELY...
            </p>
          )}
        </div>

        {/* Preset Keycaps */}
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              className="hw-keycap-dark px-3 py-1.5 font-mono text-[10px] text-[#C8C6BE]"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Command Input Slot */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-3"
        >
          <div className="hw-well-dark flex-1 flex items-center gap-2.5 px-4 py-3">
            <span className="font-mono text-xs text-[#2CE0A0] select-none">&gt;_</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask DAYSPACE AI to plan, recommend, or propose an action..."
              className="w-full bg-transparent text-sm text-[#ECEAE3] placeholder:text-[#6A6962] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="hw-keycap-orange inline-flex items-center gap-1.5 px-5 py-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] disabled:opacity-35"
          >
            Run <CornerDownLeft className="h-3.5 w-3.5" />
          </button>
        </form>
      </section>
    </div>
  );
}
