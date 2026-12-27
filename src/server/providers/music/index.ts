import { serverEnv } from "@/server/env";
import type { MusicTrackDTO } from "@/types/dayspace";

export async function searchMusic(query: string): Promise<{
  mode: "live" | "unconfigured";
  results: MusicTrackDTO[];
}> {
  const q = query.trim();
  if (!serverEnv.isJamendoConfigured) {
    return { mode: "unconfigured", results: [] };
  }
  try {
    const url = `https://api.jamendo.com/v3.0/tracks/?client_id=${encodeURIComponent(
      process.env.JAMENDO_CLIENT_ID ?? ""
    )}&format=json&limit=12${q ? `&search=${encodeURIComponent(q)}` : "&order=popularity_total"}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const data = (await res.json()) as {
        results?: Array<{
          id: string;
          name: string;
          artist_name: string;
          album_name: string;
          duration: number;
          image: string;
          audio?: string;
        }>;
      };
      const mapped: MusicTrackDTO[] = (data.results ?? []).map((t) => ({
        id: `jam_${t.id}`,
        provider: "jamendo",
        externalId: t.id,
        title: t.name,
        artist: t.artist_name,
        album: t.album_name || "Single",
        durationSec: t.duration || 180,
        mood: "Discovery",
        genre: "Independent",
        accent: "#818CF8",
        artworkUrl: t.image || "/artwork/music-vinyl.svg",
        isFavorite: false,
      }));
      return { mode: "live", results: mapped };
    }
  } catch {
    // Live Jamendo request failed
  }
  return { mode: "live", results: [] };
}
