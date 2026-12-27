import { serverEnv } from "@/server/env";
import { getStore } from "@/server/db/store";
import type { MusicTrackDTO } from "@/types/dayspace";

export async function searchMusic(query: string): Promise<{
  mode: "live" | "demo";
  results: MusicTrackDTO[];
}> {
  const q = query.trim();
  if (serverEnv.isJamendoConfigured && q.length > 0) {
    try {
      const url = `https://api.jamendo.com/v3.0/tracks/?client_id=${encodeURIComponent(
        process.env.JAMENDO_CLIENT_ID ?? ""
      )}&format=json&limit=8&search=${encodeURIComponent(q)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as {
          results?: Array<{
            id: string;
            name: string;
            artist_name: string;
            album_name: string;
            duration: number;
            image: string;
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
        if (mapped.length) return { mode: "live", results: mapped };
      }
    } catch {
      // Fallback below
    }
  }

  const all = getStore().tracks;
  const filtered = q
    ? all.filter(
        (t) =>
          t.title.toLowerCase().includes(q.toLowerCase()) ||
          t.artist.toLowerCase().includes(q.toLowerCase()) ||
          t.mood.toLowerCase().includes(q.toLowerCase())
      )
    : all;
  return { mode: "demo", results: filtered.length ? filtered : all };
}
