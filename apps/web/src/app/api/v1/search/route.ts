import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { getSnapshotForUser } from "@/server/db/store";

export async function GET(req: Request) {
  const user = await getSessionUser();
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const snap = await getSnapshotForUser(user);

  if (!q) {
    return NextResponse.json({ query: "", results: [] });
  }

  const results: Array<{ id: string; module: string; title: string; subtitle: string; href: string }> = [];

  for (const t of snap.tasks) {
    if (t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) {
      results.push({ id: t.id, module: "Tasks", title: t.title, subtitle: `${t.status} · ${t.priority}`, href: "/tasks" });
    }
  }
  for (const e of snap.events) {
    if (e.title.toLowerCase().includes(q)) {
      results.push({ id: e.id, module: "Planner", title: e.title, subtitle: e.calendarDate, href: "/planner" });
    }
  }
  for (const j of snap.journal) {
    if (j.title.toLowerCase().includes(q) || j.tags.some((tag) => tag.toLowerCase().includes(q))) {
      results.push({ id: j.id, module: "Journal", title: j.title, subtitle: `${j.mood} · ${j.entryDate}`, href: "/journal" });
    }
  }
  for (const b of snap.books) {
    if (b.title.toLowerCase().includes(q) || b.authors.some((a) => a.toLowerCase().includes(q))) {
      results.push({ id: b.id, module: "Reading", title: b.title, subtitle: b.authors.join(", "), href: "/reading" });
    }
  }
  for (const w of snap.watchlist) {
    if (w.title.toLowerCase().includes(q)) {
      results.push({ id: w.id, module: "Entertainment", title: w.title, subtitle: `${w.type} · ${w.releaseYear}`, href: "/entertainment" });
    }
  }
  for (const p of snap.photos) {
    if (p.title.toLowerCase().includes(q) || p.locationName.toLowerCase().includes(q)) {
      results.push({ id: p.id, module: "Memories", title: p.title, subtitle: p.locationName, href: "/memories" });
    }
  }

  return NextResponse.json({ query: q, results: results.slice(0, 16) });
}
