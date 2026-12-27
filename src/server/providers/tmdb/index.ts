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

const DEMO_CATALOG: NormalizedMediaSearchResult[] = [
  {
    provider: "local",
    externalId: "demo_aftersun",
    type: "MOVIE",
    title: "Aftersun",
    overview: "Sophie reflects on the shared joy and private melancholy of a holiday she took with her father twenty years earlier.",
    releaseYear: 2022,
    genres: ["Drama", "Coming of Age"],
    ratingAvg: 7.7,
    posterUrl: "/artwork/memory-coastal.svg",
    backdropAccent: "#F59E0B",
  },
  {
    provider: "local",
    externalId: "demo_blade_runner",
    type: "MOVIE",
    title: "Blade Runner 2049",
    overview: "A young blade runner's discovery of a long-buried secret leads him to track down former blade runner Rick Deckard.",
    releaseYear: 2017,
    genres: ["Sci-Fi", "Neo-Noir"],
    ratingAvg: 8.0,
    posterUrl: "/artwork/cinema-noir.svg",
    backdropAccent: "#F97316",
  },
  {
    provider: "local",
    externalId: "demo_the_bear",
    type: "SERIES",
    title: "The Bear",
    overview: "A young fine-dining chef returns to Chicago to run his family's chaotic sandwich shop.",
    releaseYear: 2022,
    genres: ["Drama", "Comedy"],
    ratingAvg: 8.6,
    posterUrl: "/artwork/food-table.svg",
    backdropAccent: "#EF4444",
  },
  {
    provider: "local",
    externalId: "demo_pachinko",
    type: "SERIES",
    title: "Pachinko",
    overview: "The hopes and dreams of four generations of a Korean immigrant family across decades.",
    releaseYear: 2022,
    genres: ["Historical", "Drama"],
    ratingAvg: 8.4,
    posterUrl: "/artwork/memory-lanterns.svg",
    backdropAccent: "#EAB308",
  },
  {
    provider: "local",
    externalId: "demo_arrival",
    type: "MOVIE",
    title: "Arrival",
    overview: "A linguist works with the military to communicate with alien lifeforms after twelve spacecraft land around the world.",
    releaseYear: 2016,
    genres: ["Sci-Fi", "Mystery"],
    ratingAvg: 7.9,
    posterUrl: "/artwork/ai-orb.svg",
    backdropAccent: "#38BDF8",
  },
];

export async function searchEntertainment(query: string): Promise<{
  mode: "live" | "demo";
  results: NormalizedMediaSearchResult[];
}> {
  const q = query.trim();
  if (serverEnv.isTmdbConfigured && q.length > 0) {
    try {
      const headers: Record<string, string> = {};
      let url = `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(q)}&include_adult=false`;
      if (process.env.TMDB_READ_ACCESS_TOKEN) {
        headers.Authorization = `Bearer ${process.env.TMDB_READ_ACCESS_TOKEN}`;
      } else if (process.env.TMDB_API_KEY) {
        url += `&api_key=${encodeURIComponent(process.env.TMDB_API_KEY)}`;
      }
      const res = await fetch(url, { headers });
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
          .slice(0, 10)
          .map((r) => ({
            provider: "tmdb" as const,
            externalId: `tmdb_${r.id}`,
            type: r.media_type === "tv" ? ("SERIES" as const) : ("MOVIE" as const),
            title: r.title || r.name || "Untitled",
            overview: r.overview || "",
            releaseYear: Number((r.release_date || r.first_air_date || "2024").slice(0, 4)),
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
      // Fall back to curated local catalog
    }
  }

  const filtered = q
    ? DEMO_CATALOG.filter(
        (m) =>
          m.title.toLowerCase().includes(q.toLowerCase()) ||
          m.genres.some((g) => g.toLowerCase().includes(q.toLowerCase()))
      )
    : DEMO_CATALOG;

  return { mode: "demo", results: filtered.length ? filtered : DEMO_CATALOG };
}
