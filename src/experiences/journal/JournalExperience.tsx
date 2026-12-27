"use client";

import React, { useState } from "react";
import { BookMarked, Feather, Globe2, Lock, Sparkles, Trash2 } from "lucide-react";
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
    return <div className="p-8 text-sm text-stone-600">Opening writing desk...</div>;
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
      toast(isDraft ? "Saved as private draft" : "Journal entry saved privately");
    }
  };

  const deleteEntry = async (entryId: string) => {
    await fetch(`/api/v1/journal/${entryId}`, { method: "DELETE" });
    setSelectedId(null);
    await refresh();
    toast("Entry removed", "info");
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
      toast(status === "PUBLISHED" ? "Article published to public blog" : "Blog draft saved");
    }
  };

  return (
    <div className="paper-surface min-h-[calc(100vh-3.5rem)] text-stone-900">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 space-y-7">
        {/* Editorial Masthead */}
        <section className="relative overflow-hidden rounded-3xl border border-stone-900/10 shadow-sm">
          <img
            src="/artwork/journal-desk.svg"
            alt="Warm journal writing desk"
            className="h-48 sm:h-56 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2B2017]/82 via-[#2B2017]/50 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8 text-stone-50">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium backdrop-blur-sm">
                {tab === "journal" ? <Lock className="h-3 w-3 text-amber-200" /> : <Globe2 className="h-3 w-3 text-emerald-200" />}
                {tab === "journal" ? "Strictly Private Sanctuary" : "Separate Public Blog"}
              </span>
              <div className="inline-flex rounded-full bg-black/35 p-1 backdrop-blur-sm">
                <button
                  onClick={() => setTab("journal")}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    tab === "journal" ? "bg-[#FAF6EF] text-stone-900" : "text-stone-200"
                  }`}
                >
                  Private Journal
                </button>
                <button
                  onClick={() => setTab("blog")}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    tab === "blog" ? "bg-[#FAF6EF] text-stone-900" : "text-stone-200"
                  }`}
                >
                  Public Blog
                </button>
              </div>
            </div>
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium">
                {tab === "journal" ? "Journal & Writing Studio" : "Published Essays"}
              </h1>
              <p className="mt-1 text-sm text-stone-200/90 max-w-xl">
                {tab === "journal"
                  ? "Private entries are never published automatically and stay excluded from AI unless you opt in."
                  : "Curated public writing kept deliberately separate from your private notebook."}
              </p>
            </div>
          </div>
        </section>

        {tab === "journal" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Writing Composer */}
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-2xl border border-stone-900/10 bg-[#FFFCF7] p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A4A3A]">
                    <Feather className="h-3.5 w-3.5" /> New Entry
                  </span>
                  <span className="font-mono text-[11px] text-stone-400">
                    {countWords(content)} words
                  </span>
                </div>

                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give this page a quiet title..."
                  className="w-full bg-transparent font-serif text-2xl font-medium text-stone-900 placeholder:text-stone-300 focus:outline-none"
                />

                <div className="flex flex-wrap gap-1.5">
                  {MOODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMood(m)}
                      className={`rounded-full px-3 py-1 text-xs transition ${
                        mood === m
                          ? "bg-[#9A4A3A] text-white"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={8}
                  placeholder="Write freely — no formatting pressure, no audience..."
                  className="w-full resize-none bg-transparent font-serif text-base leading-8 text-stone-800 placeholder:text-stone-300 focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 pt-3">
                  <button
                    type="button"
                    onClick={() => setContent((prev) => `${prev}${prev ? "\n\n" : ""}${PROMPTS[Math.floor(Math.random() * PROMPTS.length)]}\n`)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-[#9A4A3A]"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Insert writing prompt
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => saveEntry(true)}
                      className="rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => saveEntry(false)}
                      className="rounded-xl bg-[#9A4A3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#823D2F]"
                    >
                      Save Entry
                    </button>
                  </div>
                </div>
              </div>

              {/* Selected Entry Reader */}
              {activeEntry && (
                <article className="rounded-2xl border border-stone-900/10 bg-[#FFFDF9] p-6 sm:p-8 shadow-xs space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-stone-500">
                        {formatShortDate(activeEntry.entryDate)} · {activeEntry.mood}
                        {activeEntry.isDraft ? " · DRAFT" : ""}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-medium text-stone-900">
                        {activeEntry.title}
                      </h2>
                    </div>
                    <button
                      onClick={() => deleteEntry(activeEntry.id)}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-4 font-serif text-[16px] leading-8 text-stone-700 whitespace-pre-line">
                    {activeEntry.content}
                  </div>
                  {activeEntry.linkedContext && (
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                      <BookMarked className="h-3.5 w-3.5" /> Linked: {activeEntry.linkedContext}
                    </p>
                  )}
                </article>
              )}
            </div>

            {/* Archive Sidebar */}
            <aside className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 px-1">
                Recent Pages ({snapshot.journal.length})
              </p>
              {snapshot.journal.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => setSelectedId(entry.id)}
                  className={`block w-full rounded-2xl border p-4 text-left transition ${
                    activeEntry?.id === entry.id
                      ? "border-[#9A4A3A]/50 bg-[#FFFDF9] shadow-sm"
                      : "border-stone-900/8 bg-white/60 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-stone-500">
                    <span>{formatShortDate(entry.entryDate)}</span>
                    <span>{entry.mood}</span>
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-medium text-stone-900">
                    {entry.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600">
                    {entry.excerpt}
                  </p>
                </button>
              ))}
            </aside>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-2xl border border-stone-900/10 bg-[#FFFCF7] p-6 space-y-4">
              <h2 className="font-serif text-xl font-medium">Draft Public Essay</h2>
              <input
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                placeholder="Article headline"
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 font-serif text-lg"
              />
              <textarea
                value={blogContent}
                onChange={(e) => setBlogContent(e.target.value)}
                rows={7}
                placeholder="Write a piece intentionally meant for readers..."
                className="w-full rounded-xl border border-stone-200 bg-white p-3.5 font-serif text-sm leading-7"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => saveBlog("DRAFT")}
                  className="flex-1 rounded-xl border border-stone-300 py-2 text-xs font-semibold text-stone-700"
                >
                  Save Draft
                </button>
                <button
                  onClick={() => saveBlog("PUBLISHED")}
                  className="flex-1 rounded-xl bg-stone-900 py-2 text-xs font-semibold text-white"
                >
                  Publish Explicitly
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {snapshot.blogPosts.map((post) => (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-2xl border border-stone-900/10 bg-white shadow-xs"
                >
                  <img src={post.coverUrl} alt={post.title} className="h-44 w-full object-cover" />
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="uppercase tracking-wider text-stone-500">
                        {post.category} · {post.readingTime} min read
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          post.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-medium text-stone-900">{post.title}</h3>
                    <p className="text-sm leading-relaxed text-stone-600">{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
