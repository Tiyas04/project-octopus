"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Link2,
  Loader2,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useDayspace } from "@/components/global/DayspaceProvider";
import type { MusicTrackDTO } from "@/types/dayspace";

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function parseSpotifyEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  const match = trimmed.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode)\/([a-zA-Z0-9]+)/
  );
  if (match) {
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
  }
  return null;
}

export function MusicExperience() {
  const { snapshot, loading, toast } = useDayspace();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [provider, setProvider] = useState<"spotify" | "jamendo">("jamendo");
  const [discovered, setDiscovered] = useState<MusicTrackDTO[]>([]);
  const [fetching, setFetching] = useState(false);
  const [providerNotice, setProviderNotice] = useState<string | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [query, setQuery] = useState("");
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const [spotifyLinkInput, setSpotifyLinkInput] = useState("");
  const [customEmbedUrl, setCustomEmbedUrl] = useState<string | null>(null);

  const tracks = discovered.length > 0 ? discovered : (snapshot?.tracks ?? []);
  const current = tracks[activeIdx] ?? tracks[0] ?? null;

  const fetchTracks = useCallback(async (q: string, target: "spotify" | "jamendo") => {
    setFetching(true);
    setProviderNotice(null);
    setPlaybackError(null);
    setPlaying(false);
    try {
      const res = await fetch(
        `/api/v1/music/search?provider=${target}&q=${encodeURIComponent(q)}`
      );
      if (!res.ok) return;
      const data = (await res.json()) as { results: MusicTrackDTO[]; error?: string };
      setDiscovered(data.results);
      setActiveIdx(0);
      setElapsed(0);
      if (data.error) setProviderNotice(data.error);
      else if (data.results.length === 0) setProviderNotice(`No tracks returned from ${target}.`);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/v1/music/search?provider=${provider}&q=`);
        if (!res.ok || !active) return;
        const data = (await res.json()) as { results: MusicTrackDTO[]; error?: string };
        if (!active) return;
        setDiscovered(data.results);
        setActiveIdx(0);
        setElapsed(0);
        setPlaying(false);
        setPlaybackError(null);
        setProviderNotice(
          data.error ??
            (data.results.length === 0 ? `No tracks returned from ${provider}.` : null)
        );
      } catch {
        if (active) setProviderNotice(`Could not reach ${provider}.`);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [provider]);

  useEffect(() => {
    const el = audioRef.current;
    if (el) el.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !current?.audioUrl || current.provider === "spotify") {
      el?.pause();
      return;
    }
    if (el.src !== current.audioUrl) {
      el.src = current.audioUrl;
      el.load();
    }
    if (playing) {
      el.play()
        ?.then(() => setPlaybackError(null))
        .catch((err) => {
          setPlaying(false);
          setPlaybackError(err instanceof Error ? err.message : "Could not play audio stream.");
        });
    } else {
      el.pause();
    }
  }, [current?.audioUrl, current?.provider, playing]);

  const selectTrack = useCallback((idx: number, autoPlay = true) => {
    setCustomEmbedUrl(null);
    setActiveIdx(idx);
    setElapsed(0);
    setPlaybackError(null);
    setPlaying(autoPlay);
  }, []);

  const handleNext = useCallback(() => {
    if (!tracks.length) return;
    selectTrack((activeIdx + 1) % tracks.length, true);
  }, [activeIdx, selectTrack, tracks.length]);

  const handlePrev = useCallback(() => {
    if (!tracks.length) return;
    selectTrack((activeIdx - 1 + tracks.length) % tracks.length, true);
  }, [activeIdx, selectTrack, tracks.length]);

  const handleSeek = (nextTime: number) => {
    const el = audioRef.current;
    setElapsed(nextTime);
    if (el && Number.isFinite(el.duration)) el.currentTime = nextTime;
  };

  const handleLoadSpotifyLink = (e: React.FormEvent) => {
    e.preventDefault();
    const embed = parseSpotifyEmbedUrl(spotifyLinkInput);
    if (!embed) {
      toast("Paste a valid open.spotify.com track, album, or playlist URL", "error");
      return;
    }
    setPlaying(false);
    setCustomEmbedUrl(embed);
    setSpotifyLinkInput("");
    toast("Spotify deck loaded");
  };

  if (loading || !snapshot) {
    return (
      <div className="mx-auto max-w-[1440px] p-6 font-mono text-xs text-[#9A9890]">
        {"//"} POWERING TAP-08 STEREO DECK...
      </div>
    );
  }

  const totalSec = duration > 0 ? duration : (current?.durationSec ?? 0);
  const activeSpotifyEmbed =
    customEmbedUrl ??
    (current?.provider === "spotify"
      ? `https://open.spotify.com/embed/track/${current.externalId}?utm_source=generator&theme=0`
      : null);

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-6 space-y-5 text-[#ECEAE3]">
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={handleNext}
        onError={() => {
          setPlaying(false);
          setPlaybackError("Stream failed to load.");
        }}
      />

      {/* Hardware Deck Header */}
      <header className="hw-module-dark p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A9890]">
            <span
              className="hw-led h-2 w-2"
              style={{
                backgroundColor: playing ? "#2CE0A0" : "#FF7B29",
                color: playing ? "#2CE0A0" : "#FF7B29",
              }}
            />
            <span>TAP-08 // STEREO TAPE DECK</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#ECEAE3]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Music Room
          </h1>
        </div>

        {/* Source Rocker Switch */}
        <div className="hw-well-dark p-1 flex items-center gap-1">
          <button
            onClick={() => setProvider("jamendo")}
            className={`px-4 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] ${
              provider === "jamendo" ? "hw-keycap-orange" : "text-[#9A9890]"
            }`}
          >
            Jamendo MP3
          </button>
          <button
            onClick={() => setProvider("spotify")}
            className={`px-4 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] ${
              provider === "spotify" ? "hw-keycap-dark text-[#ECEAE3]" : "text-[#9A9890]"
            }`}
          >
            Spotify
          </button>
        </div>
      </header>

      {providerNotice && (
        <div className="hw-well-dark border-l-2 border-l-[#FF7B29] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#D8D5CD]">
          <span className="inline-flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF7B29]" />
            <span>{providerNotice}</span>
          </span>
          {provider === "spotify" && (
            <button
              onClick={() => setProvider("jamendo")}
              className="hw-keycap-orange px-3 py-1 font-mono text-[9.5px] font-bold uppercase"
            >
              Use Jamendo
            </button>
          )}
        </div>
      )}

      {/* Stereo Hardware Deck */}
      {activeSpotifyEmbed ? (
        <section className="hw-module-dark p-4 space-y-3">
          <div className="flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A9890]">
            <span>{"//"} SPOTIFY EMBED CARTRIDGE</span>
            {customEmbedUrl && (
              <button
                onClick={() => setCustomEmbedUrl(null)}
                className="hw-keycap-dark px-3 py-1 text-[9.5px]"
              >
                Eject
              </button>
            )}
          </div>
          <div className="hw-well-dark p-2">
            <iframe
              title="Spotify Embed Player"
              src={activeSpotifyEmbed}
              width="100%"
              height="352"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="border-0 rounded-[6px]"
            />
          </div>
        </section>
      ) : (
        <section className="hw-module-dark p-4 sm:p-6 grid grid-cols-1 gap-6 md:grid-cols-12 items-stretch">
          {/* Sleeve + Speaker Grille */}
          <div className="md:col-span-4 hw-well-dark p-4 flex flex-col items-center justify-between gap-4">
            <img
              src={current?.artworkUrl || "/artwork/music-vinyl.svg"}
              alt={current?.title || "Track sleeve"}
              className={`aspect-square w-48 object-cover rounded-[6px] border border-white/15 ${
                playing ? "shadow-[0_0_24px_rgba(255,123,41,0.28)]" : "opacity-85"
              }`}
            />
            <div className="hw-speaker-dark h-8 w-full rounded-[4px]" />
          </div>

          {/* LCD Readout & Tactile Transport */}
          <div className="md:col-span-8 flex flex-col justify-between gap-5">
            <div className="hw-lcd p-5 space-y-3">
              {current ? (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#2CE0A0]">
                        TRK {String(activeIdx + 1).padStart(2, "0")}/
                        {String(tracks.length).padStart(2, "0")} {"//"}{" "}
                        {playing ? "PLAYING" : "STANDBY"}
                      </p>
                      <h2
                        className="mt-1.5 text-2xl sm:text-4xl font-bold text-[#F2FBF7] truncate"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {current.title}
                      </h2>
                      <p className="mt-1 font-mono text-xs text-[#7DA898] truncate">
                        {current.artist} — {current.album}
                      </p>
                    </div>
                    <div className="text-right font-mono text-lg font-semibold tabular-nums text-[#2CE0A0] shrink-0">
                      {formatSec(elapsed)}
                      <span className="block text-[10px] text-[#7DA898]">
                        / {formatSec(totalSec)}
                      </span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, totalSec)}
                    step={0.5}
                    value={Math.min(elapsed, Math.max(1, totalSec))}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    aria-label="Track progress"
                    className="h-1 w-full cursor-pointer accent-[#FF4F17]"
                  />

                  {playbackError && (
                    <p className="font-mono text-xs text-[#FF7B72]">{playbackError}</p>
                  )}
                </>
              ) : (
                <div className="py-4 space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF7B29]">
                    {fetching ? "TUNING..." : "NO TAPE LOADED"}
                  </p>
                  <p
                    className="text-2xl font-bold text-[#F2FBF7]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Search Jamendo MP3 or paste a Spotify URL below.
                  </p>
                </div>
              )}
            </div>

            {/* Physical Mechanical Transport Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handlePrev}
                className="hw-keycap-dark p-3"
                aria-label="Previous"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPlaying((p) => !p)}
                className="hw-keycap-orange h-11 px-7 inline-flex items-center justify-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em]"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playing ? "Pause" : "Play"}
              </button>
              <button
                onClick={handleNext}
                className="hw-keycap-dark p-3"
                aria-label="Next"
              >
                <SkipForward className="h-4 w-4" />
              </button>

              <div className="ml-auto hw-well-dark px-3 py-2 flex items-center gap-2.5">
                <button
                  onClick={() => setMuted((m) => !m)}
                  className="text-[#9A9890] hover:text-[#ECEAE3]"
                  aria-label="Toggle mute"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="h-4 w-4 text-[#FF7B29]" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    setMuted(false);
                    setVolume(Number(e.target.value));
                  }}
                  aria-label="Volume"
                  className="h-1 w-24 cursor-pointer accent-[#2CE0A0]"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Dual Patch Inputs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <form onSubmit={handleLoadSpotifyLink} className="hw-module-dark p-3 flex items-center gap-2.5">
          <div className="hw-well-dark flex-1 flex items-center gap-2.5 px-3 py-2">
            <Link2 className="h-3.5 w-3.5 text-[#FF7B29] shrink-0" />
            <input
              value={spotifyLinkInput}
              onChange={(e) => setSpotifyLinkInput(e.target.value)}
              placeholder="Paste open.spotify.com track/album/playlist..."
              className="w-full bg-transparent font-mono text-xs text-[#ECEAE3] placeholder:text-[#6A6962] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="hw-keycap-dark px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
          >
            Load
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchTracks(query, provider);
          }}
          className="hw-module-dark p-3 flex items-center gap-2.5"
        >
          <div className="hw-well-dark flex-1 flex items-center gap-2.5 px-3 py-2">
            <Search className="h-3.5 w-3.5 text-[#9A9890] shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${provider}...`}
              className="w-full bg-transparent font-mono text-xs text-[#ECEAE3] placeholder:text-[#6A6962] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={fetching}
            className="hw-keycap-orange inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em]"
          >
            {fetching && <Loader2 className="h-3 w-3 animate-spin" />} Find
          </button>
        </form>
      </div>

      {/* Cassette Track Index */}
      {tracks.length > 0 && (
        <section className="hw-module-dark p-4 space-y-2.5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A9890] px-1">
            {"//"} LOADED REEL ({tracks.length} TRACKS)
          </p>
          <div className="hw-well-dark p-2 space-y-1.5">
            {tracks.map((track, idx) => (
              <button
                key={track.id}
                onClick={() => selectTrack(idx, true)}
                className={`flex w-full items-center gap-4 rounded-[6px] px-3.5 py-2.5 text-left transition ${
                  idx === activeIdx && !customEmbedUrl
                    ? "bg-[#2C2F36] text-[#ECEAE3] border border-[#FF7B29]/50"
                    : "text-[#9A9890] hover:bg-white/5 hover:text-[#ECEAE3]"
                }`}
              >
                <span className="font-mono text-[10px] font-semibold tabular-nums w-6 text-[#FF7B29]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span
                  className="flex-1 truncate text-sm font-semibold text-[#ECEAE3]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {track.title}
                </span>
                <span className="hidden sm:inline truncate text-xs max-w-[200px]">
                  {track.artist}
                </span>
                <span className="font-mono text-[10.5px] tabular-nums">
                  {formatSec(track.durationSec)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
