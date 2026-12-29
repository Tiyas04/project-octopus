"use client";

import React, { useState } from "react";
import { Feather, Globe2, Lock, Sparkles, Trash2 } from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import { countWords, formatShortDate } from "@/lib/utils";

const MOODS = ["Serene", "Inspired", "Reflective", "Grateful", "Curious", "Tired"];
const PROMPTS = [
  "What quiet detail made today worth remembering?",
  "What tension are you ready to set down this week?",
  "Describe a place where your mind immediately slows down.",
];

export function JournalExperience() {
  const { snapshot, loading, refresh, toast } = useDayspace();
  const [tab, setTab] = useState<"journal" | "blog">("journal");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("Reflective");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [blogTitle, setBlogTitle] = useState("");
  const [blogContent, setBlogContent] = useState("");

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#5A5851]">
        {"//"} LOADING FOL-05 TYPEWRITER TRAY...
      </div>
    );
  }

  const activeEntry = snapshot.journal.find((j) => j.id === selectedId) ?? snapshot.journal[0];

  const saveEntry = async (isDraft: boolean) => {
    if (!title.trim() || !content.trim()) return;
    const res = await fetch("/api/v1/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        content,
        mood,
        tags: [],
        entryDate: new Date().toISOString().slice(0, 10),
        isDraft,
      }),
    });
    if (res.ok) {
      setTitle("");
      setContent("");
      await refresh();
      toast(isDraft ? "Draft tucked in tray" : "Page sealed privately");
    }
  };

  const deleteEntry = async (entryId: string) => {
    await fetch(`/api/v1/journal/${entryId}`, { method: "DELETE" });
    setSelectedId(null);
    await refresh();
    toast("Page removed", "info");
  };

  const saveBlog = async (status: "DRAFT" | "PUBLISHED") => {
    if (!blogTitle.trim() || !blogContent.trim()) return;
    const res = await fetch("/api/v1/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: blogTitle,
        content: blogContent,
        category: "Essays",
        status,
      }),
    });
    if (res.ok) {
      setBlogTitle("");
      setBlogContent("");
      await refresh();
      toast(status === "PUBLISHED" ? "Essay published" : "Essay draft saved");
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5">
      {/* Header Module */}
      <header className="hw-module p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5851]">
            <span
              className="hw-led h-2 w-2"
              style={{ backgroundColor: "#B8472A", color: "#B8472A" }}
            />
            {tab === "journal" ? <Lock className="h-3 w-3 text-[#B8472A]" /> : <Globe2 className="h-3 w-3 text-[#B8472A]" />}
            <span>
              FOL-05 // {tab === "journal" ? "PRIVATE TYPEWRITER TRAY" : "PUBLIC ESSAYS PRESS"}
            </span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18191B]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {tab === "journal" ? "Journal Studio" : "Published Essays"}
          </h1>
        </div>

        <div className="hw-well p-1 flex items-center gap-1">
          <button
            onClick={() => setTab("journal")}
            className={`px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] ${
              tab === "journal" ? "hw-keycap text-[#18191B]" : "text-[#5A5851]"
            }`}
          >
            Private Folio
          </button>
          <button
            onClick={() => setTab("blog")}
            className={`px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] ${
              tab === "blog" ? "hw-keycap text-[#18191B]" : "text-[#5A5851]"
            }`}
          >
            Public Essays
          </button>
        </div>
      </header>

      {tab === "journal" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Typewriter Sheet */}
          <div className="lg:col-span-8 space-y-5">
            <div className="hw-module p-3.5 sm:p-5 space-y-4">
              <div className="flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5851]">
                <span className="inline-flex items-center gap-2">
                  <span className="hw-screw" /> PAPER SHEET // LOADED
                </span>
                <span className="tabular-nums font-semibold text-[#18191B]">
                  {countWords(content)} WDS
                </span>
              </div>

              <div className="paper-surface rounded-[8px] border border-[#18191B]/18 p-5 sm:p-8 shadow-[inset_0_2px_6px_rgba(24,25,27,0.06)] space-y-5">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Untitled entry..."
                  className="w-full bg-transparent font-serif text-3xl font-normal tracking-[-0.015em] text-[#18191B] placeholder:text-[#ABA496] focus:outline-none border-b border-dashed border-[#18191B]/18 pb-3"
                />

                <div className="flex flex-wrap gap-1.5">
                  {MOODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMood(m)}
                      className={`px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition ${
                        mood === m
                          ? "hw-keycap-orange"
                          : "hw-keycap text-[#5A5851]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={10}
                  placeholder="Write without an audience..."
                  className="w-full resize-none bg-transparent font-serif text-[17px] leading-[1.9] text-[#2A2622] placeholder:text-[#ABA496] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setContent(
                      (prev) =>
                        `${prev}${prev ? "\n\n" : ""}${PROMPTS[Math.floor(Math.random() * PROMPTS.length)]}\n`
                    )
                  }
                  className="hw-keycap inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                >
                  <Sparkles className="h-3 w-3 text-[#B8472A]" /> Draw Prompt
                </button>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => saveEntry(true)}
                    className="hw-keycap px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => saveEntry(false)}
                    className="hw-keycap-orange px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                  >
                    Seal Page
                  </button>
                </div>
              </div>
            </div>

            {activeEntry && (
              <article className="hw-module p-4 sm:p-6 space-y-4">
                <div className="paper-surface rounded-[8px] border border-[#18191B]/15 p-5 sm:p-7 space-y-4">
                  <div className="flex items-start justify-between gap-4 border-b border-dashed border-[#18191B]/20 pb-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8472A]">
                        {formatShortDate(activeEntry.entryDate)} · {activeEntry.mood}
                        {activeEntry.isDraft ? " · DRAFT" : ""}
                      </p>
                      <h2 className="mt-1 font-serif text-3xl font-normal text-[#18191B]">
                        {activeEntry.title}
                      </h2>
                    </div>
                    <button
                      onClick={() => deleteEntry(activeEntry.id)}
                      className="hw-keycap p-2 text-[#5A5851] hover:text-[#FF4F17]"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="font-serif text-[17px] leading-[1.9] text-[#2A2622] whitespace-pre-line max-w-[68ch]">
                    {activeEntry.content}
                  </div>
                </div>
              </article>
            )}
          </div>

          {/* Archive Card Drawer */}
          <aside className="lg:col-span-4 hw-module p-4 space-y-3 h-fit">
            <div className="flex items-center justify-between px-1">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
                {"//"} ARCHIVE DRAWER ({snapshot.journal.length})
              </span>
              <span className="hw-screw" />
            </div>

            <div className="hw-well p-2.5 space-y-2">
              {snapshot.journal.length === 0 ? (
                <div className="hw-ticket p-5 space-y-2 text-center">
                  <Feather className="mx-auto h-4 w-4 text-[#B8472A]" />
                  <p className="text-xs text-[#5A5851]">
                    Empty tray. Private pages never feed AI unless you opt in under SYS-00.
                  </p>
                </div>
              ) : (
                snapshot.journal.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => setSelectedId(entry.id)}
                    className={`hw-ticket block w-full p-3 text-left transition ${
                      activeEntry?.id === entry.id
                        ? "ring-2 ring-[#B8472A]"
                        : "hover:-translate-y-px"
                    }`}
                  >
                    <div className="flex justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#7E7B73]">
                      <span>{formatShortDate(entry.entryDate)}</span>
                      <span className="text-[#B8472A]">{entry.mood}</span>
                    </div>
                    <h3 className="mt-1 font-serif text-base text-[#18191B] truncate">
                      {entry.title}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[#5A5851]">{entry.excerpt}</p>
                  </button>
                ))
              )}
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 hw-module p-4 sm:p-5 space-y-4 h-fit">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851]">
              {"//"} DRAFT PUBLIC ESSAY
            </p>
            <div className="paper-surface rounded-[8px] border border-[#18191B]/15 p-4 space-y-3">
              <input
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                placeholder="Headline"
                className="w-full border-b border-dashed border-[#18191B]/25 bg-transparent py-2 font-serif text-2xl focus:outline-none"
              />
              <textarea
                value={blogContent}
                onChange={(e) => setBlogContent(e.target.value)}
                rows={8}
                placeholder="Writing intentionally meant for public readers..."
                className="w-full bg-transparent font-serif text-sm leading-7 focus:outline-none"
              />
            </div>
            <div className="flex gap-2.5">
              <button
                onClick={() => saveBlog("DRAFT")}
                className="hw-keycap flex-1 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
              >
                Draft
              </button>
              <button
                onClick={() => saveBlog("PUBLISHED")}
                className="hw-keycap-orange flex-1 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em]"
              >
                Publish
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 hw-module p-4 space-y-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5851] px-1">
              {"//"} PUBLISHED FEED ({snapshot.blogPosts.length})
            </p>
            <div className="hw-well p-3 space-y-2.5">
              {snapshot.blogPosts.length === 0 ? (
                <p className="py-12 text-center font-mono text-xs uppercase text-[#7E7B73]">
                  {"//"} NO PUBLIC ESSAYS YET
                </p>
              ) : (
                snapshot.blogPosts.map((post) => (
                  <article key={post.id} className="hw-ticket p-4 space-y-2">
                    <div className="flex justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#5A5851]">
                      <span>
                        {post.category} · {post.readingTime} min
                      </span>
                      <span className="text-[#B8472A]">[{post.status}]</span>
                    </div>
                    <h3 className="font-serif text-2xl text-[#18191B]">{post.title}</h3>
                    <p className="text-sm leading-relaxed text-[#5A5851]">{post.excerpt}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
