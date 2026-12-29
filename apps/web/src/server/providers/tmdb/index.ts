import { serverEnv } from "@/server/env";

export interface NormalizedMediaSearchResult {
  provider: "tmdb" | "local";
  externalId: string;
  type: "MOVIE" | "SERIES";
  title: string;
  overview: string;
  releaseYear: number;
  genres: string[];
  ratingAvg: number;
  posterUrl: string;
  backdropAccent: string;
}

export async function searchEntertainment(query: string): Promise<{
  mode: "live" | "unconfigured";
  results: NormalizedMediaSearchResult[];
}> {
  const q = query.trim();
  if (!serverEnv.isTmdbConfigured) {
    return { mode: "unconfigured", results: [] };
  }
  if (!q) {
    return { mode: "live", results: [] };
  }
  try {
    const headers: Record<string, string> = {};
    let url = `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(q)}&include_adult=false`;
    if (process.env.TMDB_READ_ACCESS_TOKEN) {
      headers.Authorization = `Bearer ${process.env.TMDB_READ_ACCESS_TOKEN}`;
    } else if (process.env.TMDB_API_KEY) {
      url += `&api_key=${encodeURIComponent(process.env.TMDB_API_KEY)}`;
    }
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const data = (await res.json()) as {
        results?: Array<{
          id: number;
          media_type: string;
          title?: string;
          name?: string;
          overview?: string;
          release_date?: string;
          first_air_date?: string;
          vote_average?: number;
          poster_path?: string;
        }>;
      };
      const mapped = (data.results ?? [])
        .filter((r) => r.media_type === "movie" || r.media_type === "tv")
        .slice(0, 12)
        .map((r) => ({
          provider: "tmdb" as const,
          externalId: `tmdb_${r.id}`,
          type: r.media_type === "tv" ? ("SERIES" as const) : ("MOVIE" as const),
          title: r.title || r.name || "Untitled",
          overview: r.overview || "",
          releaseYear: Number((r.release_date || r.first_air_date || "0").slice(0, 4)) || 0,
          genres: [r.media_type === "tv" ? "Series" : "Feature Film"],
          ratingAvg: Math.round((r.vote_average ?? 0) * 10) / 10,
          posterUrl: r.poster_path
            ? `https://image.tmdb.org/t/p/w500${r.poster_path}`
            : "/artwork/cinema-noir.svg",
          backdropAccent: "#F59E0B",
        }));
      return { mode: "live", results: mapped };
    }
  } catch {
    // Live TMDB search failed
  }
  return { mode: "live", results: [] };
}
