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

const FALLBACK_BOOKS: NormalizedBookResult[] = [
  {
    provider: "local",
    externalId: "loc_wind_sand",
    title: "Wind, Sand and Stars",
    authors: ["Antoine de Saint-Exupéry"],
    publishYear: 1939,
    pageCount: 240,
    coverAccent: "#3B6182",
  },
  {
    provider: "local",
    externalId: "loc_creative_act",
    title: "The Creative Act",
    authors: ["Rick Rubin"],
    publishYear: 2023,
    pageCount: 432,
    coverAccent: "#8B6F4E",
  },
  {
    provider: "local",
    externalId: "loc_norwegian_wood",
    title: "Norwegian Wood",
    authors: ["Haruki Murakami"],
    publishYear: 1987,
    pageCount: 296,
    coverAccent: "#466365",
  },
  {
    provider: "local",
    externalId: "loc_meditations",
    title: "Meditations",
    authors: ["Marcus Aurelius"],
    publishYear: 180,
    pageCount: 254,
    coverAccent: "#6F5B48",
  },
];

export async function searchBooks(query: string): Promise<{
  mode: "live" | "demo";
  results: NormalizedBookResult[];
}> {
  const q = query.trim();
  if (q.length > 1) {
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=8`,
        {
          headers: { "User-Agent": serverEnv.openLibraryUserAgent },
          signal: AbortSignal.timeout(4000),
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
        if (mapped.length) return { mode: "live", results: mapped };
      }
    } catch {
      // Offline / rate-limit fallback
    }
  }

  const filtered = q
    ? FALLBACK_BOOKS.filter(
        (b) =>
          b.title.toLowerCase().includes(q.toLowerCase()) ||
          b.authors.some((a) => a.toLowerCase().includes(q.toLowerCase()))
      )
    : FALLBACK_BOOKS;
  return { mode: "demo", results: filtered.length ? filtered : FALLBACK_BOOKS };
}
