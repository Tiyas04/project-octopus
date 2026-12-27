"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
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
    return <div className="p-8 text-sm text-sky-200">Awakening DAYSPACE AI...</div>;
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
        decision === "confirm" ? "Confirmed & executed safely via backend" : "Proposal dismissed",
        decision === "confirm" ? "success" : "info"
      );
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#050814] text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-8 space-y-6">
        {/* Futuristic Aurora Header */}
        <section className="relative overflow-hidden rounded-3xl border border-sky-400/20">
          <img
            src="/artwork/ai-orb.svg"
            alt="DAYSPACE AI orb"
            className="h-44 sm:h-52 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050814]/92 via-[#050814]/60 to-transparent" />
          <div className="absolute inset-0 flex flex-wrap items-end justify-between gap-4 p-6 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-sky-300 ring-1 ring-sky-400/30">
                <Sparkles className="h-3.5 w-3.5" /> Safe Action Orchestrator
              </span>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-white">
                DAYSPACE AI
              </h1>
            </div>
            <div className="inline-flex rounded-xl border border-white/15 bg-black/50 p-1 backdrop-blur-md">
              {(["groq", "gemini"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setProvider(p)}
                  className={`rounded-lg px-3.5 py-1.5 font-mono text-xs uppercase transition ${
                    provider === p ? "bg-sky-500 text-slate-950 font-bold" : "text-slate-300"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Explicit Privacy Boundary Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              Journal: <strong>{snapshot.privacy.allowAIJournalRead ? "ALLOWED" : "EXCLUDED"}</strong> ·
              Photos: <strong>{snapshot.privacy.allowAIPhotosRead ? "ALLOWED" : "EXCLUDED"}</strong> ·
              Tasks: <strong>{snapshot.privacy.allowAITasksRead ? "ALLOWED" : "EXCLUDED"}</strong> ·
              AI never writes directly to your database.
            </span>
          </span>
          <Link href="/settings" className="font-semibold text-sky-300 hover:underline">
            Privacy Controls →
          </Link>
        </div>

        {/* Conversation Thread */}
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 min-h-[320px]">
          {(conversation?.messages ?? []).map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-sky-500 text-slate-950 font-medium"
                    : "border border-white/10 bg-[#0E1426] text-slate-200"
                }`}
              >
                {msg.content}
              </div>

              {/* Structured Confirmation Proposal Cards */}
              {msg.proposals && msg.proposals.length > 0 && (
                <div className="mt-2.5 w-full max-w-md space-y-2">
                  {msg.proposals.map((prop) => (
                    <div
                      key={prop.id}
                      className="rounded-2xl border border-sky-400/30 bg-sky-950/40 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-sky-300">{prop.actionType}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            prop.status === "CONFIRMED"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : prop.status === "REJECTED"
                                ? "bg-rose-500/20 text-rose-300"
                                : "bg-amber-500/20 text-amber-200"
                          }`}
                        >
                          {prop.status}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-white">{prop.summary}</p>
                      {prop.status === "PENDING" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => decideAction(prop.id, "confirm")}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                          >
                            <Check className="h-3.5 w-3.5" /> Confirm Action
                          </button>
                          <button
                            onClick={() => decideAction(prop.id, "reject")}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2 text-xs font-medium text-slate-300 hover:bg-white/10"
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
          ))}
          {sending && (
            <p className="text-xs font-mono text-sky-300 animate-pulse">Thinking safely...</p>
          )}
        </div>

        {/* Prompt Chips */}
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              className="rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs text-slate-300 transition hover:border-sky-400/40 hover:bg-sky-500/15 hover:text-white"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0C1224] p-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask DAYSPACE AI to plan, recommend, or propose an action..."
            className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-40"
          >
            <Send className="h-4 w-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
