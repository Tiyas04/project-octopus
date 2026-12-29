import { serverEnv } from "@/server/env";
import type { MusicTrackDTO } from "@/types/dayspace";

export interface MusicSearchResponse {
  provider: "jamendo" | "spotify";
  mode: "live" | "unconfigured" | "restricted";
  results: MusicTrackDTO[];
  error?: string;
}

let cachedSpotifyToken: { token: string; expiresAt: number } | null = null;

async function getSpotifyAccessToken(): Promise<{ token?: string; error?: string }> {
  if (!serverEnv.isSpotifyConfigured) {
    return { error: "Spotify credentials are missing from your environment." };
  }
  if (cachedSpotifyToken && Date.now() < cachedSpotifyToken.expiresAt - 30_000) {
    return { token: cachedSpotifyToken.token };
  }
  try {
    const auth = Buffer.from(
      `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
    ).toString("base64");
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return { error: `Spotify auth failed (HTTP ${res.status}).` };
    }
    const data = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) {
      return { error: "Spotify did not return an access token." };
    }
    cachedSpotifyToken = {
      token: data.access_token,
      expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
    };
    return { token: data.access_token };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Spotify auth request failed." };
  }
}

export async function searchSpotify(query: string): Promise<MusicSearchResponse> {
  if (!serverEnv.isSpotifyConfigured) {
    return {
      provider: "spotify",
      mode: "unconfigured",
      results: [],
      error: "Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env to enable Spotify search.",
    };
  }
  const { token, error: authErr } = await getSpotifyAccessToken();
  if (!token) {
    return { provider: "spotify", mode: "unconfigured", results: [], error: authErr };
  }

  const q = query.trim() || "lofi";
  try {
    const res = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=12`,
      {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (res.status === 403) {
      const msg = (await res.text().catch(() => "")).trim();
      return {
        provider: "spotify",
        mode: "restricted",
        results: [],
        error:
          msg ||
          "Spotify requires an active Premium subscription on the developer app owner's account for Web API search. You can still paste any Spotify link below to play via embed, or switch to Jamendo.",
      };
    }
    if (!res.ok) {
      return {
        provider: "spotify",
        mode: "live",
        results: [],
        error: `Spotify search failed (HTTP ${res.status}).`,
      };
    }

    const data = (await res.json()) as {
      tracks?: {
        items?: Array<{
          id: string;
          name: string;
          duration_ms: number;
          preview_url?: string | null;
          artists?: Array<{ name: string }>;
          album?: {
            name?: string;
            images?: Array<{ url: string }>;
          };
        }>;
      };
    };

    const results: MusicTrackDTO[] = (data.tracks?.items ?? []).map((t) => ({
      id: `sp_${t.id}`,
      provider: "spotify",
      externalId: t.id,
      title: t.name,
      artist: (t.artists ?? []).map((a) => a.name).join(", ") || "Unknown Artist",
      album: t.album?.name || "Single",
      durationSec: Math.round((t.duration_ms ?? 180000) / 1000),
      mood: "Spotify",
      genre: "Track",
      accent: "#1DB954",
      artworkUrl: t.album?.images?.[0]?.url || "/artwork/music-vinyl.svg",
      audioUrl: t.preview_url || undefined,
      isFavorite: false,
    }));

    return { provider: "spotify", mode: "live", results };
  } catch (err) {
    return {
      provider: "spotify",
      mode: "live",
      results: [],
      error: err instanceof Error ? err.message : "Spotify search request failed.",
    };
  }
}

export async function searchMusic(
  query: string,
  provider: "jamendo" | "spotify" = "jamendo"
): Promise<MusicSearchResponse> {
  if (provider === "spotify") {
    return searchSpotify(query);
  }
  const q = query.trim();
  if (!serverEnv.isJamendoConfigured) {
    return { provider: "jamendo", mode: "unconfigured", results: [] };
  }
  try {
    const url = `https://api.jamendo.com/v3.0/tracks/?client_id=${encodeURIComponent(
      process.env.JAMENDO_CLIENT_ID ?? ""
    )}&format=json&audioformat=mp32&limit=12${
      q ? `&search=${encodeURIComponent(q)}` : "&order=popularity_total"
    }`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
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
          audiodownload?: string;
        }>;
      };
      const results: MusicTrackDTO[] = (data.results ?? [])
        .filter((t) => Boolean(t.audio || t.audiodownload))
        .map((t) => ({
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
          audioUrl: t.audio || t.audiodownload,
          isFavorite: false,
        }));
      return { provider: "jamendo", mode: "live", results };
    }
  } catch {
    // Live Jamendo request failed
  }
  return { provider: "jamendo", mode: "live", results: [] };
}
