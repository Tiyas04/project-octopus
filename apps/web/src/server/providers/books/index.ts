import { serverEnv } from "@/server/env";

export interface NormalizedBookResult {
  provider: "openlibrary" | "local";
  externalId: string;
  title: string;
  authors: string[];
  publishYear: number;
  pageCount: number;
  coverUrl?: string;
  coverAccent: string;
}

export async function searchBooks(query: string): Promise<{
  mode: "live";
  results: NormalizedBookResult[];
}> {
  const q = query.trim();
  if (q.length < 2) {
    return { mode: "live", results: [] };
  }
  try {
    const res = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=12`,
      {
        headers: { "User-Agent": serverEnv.openLibraryUserAgent },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        docs?: Array<{
          key: string;
          title: string;
          author_name?: string[];
          first_publish_year?: number;
          number_of_pages_median?: number;
          cover_i?: number;
        }>;
      };
      const accents = ["#A65E46", "#3A5A6B", "#4F6D5A", "#6D597A", "#8B6F4E"];
      const mapped = (data.docs ?? []).map((d, i) => ({
        provider: "openlibrary" as const,
        externalId: d.key.replace("/works/", ""),
        title: d.title,
        authors: d.author_name ?? ["Unknown Author"],
        publishYear: d.first_publish_year ?? 0,
        pageCount: d.number_of_pages_median ?? 220,
        coverUrl: d.cover_i
          ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`
          : undefined,
        coverAccent: accents[i % accents.length],
      }));
      return { mode: "live", results: mapped };
    }
  } catch {
    // Open Library fetch failed
  }
  return { mode: "live", results: [] };
}
