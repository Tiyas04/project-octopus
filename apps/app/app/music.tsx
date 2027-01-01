import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { HW_COLORS, type MusicTrackDTO } from "@dayspace/shared";
import {
  HwKeycap,
  HwLcd,
  HwModule,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

function formatSec(sec: number): string {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.floor(Math.max(0, sec) % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function MusicScreen() {
  const router = useRouter();
  const { client, snapshot, notify } = useAppData();

  const [provider, setProvider] = useState<"jamendo" | "spotify">("jamendo");
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState<MusicTrackDTO[]>(snapshot?.tracks ?? []);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [searching, setSearching] = useState(false);
  const webAudioRef = useRef<{ pause: () => void; play: () => Promise<void>; src: string } | null>(null);

  const current = tracks[activeIdx] ?? tracks[0] ?? null;

  const loadTracks = async (target: "jamendo" | "spotify", q: string) => {
    setSearching(true);
    setNotice(null);
    setPlaying(false);
    try {
      const data = await client.searchMusic(target, q);
      setTracks(data.results);
      setActiveIdx(0);
      if (data.error) setNotice(data.error);
    } catch {
      setNotice(`Could not reach ${target}`);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    void loadTracks(provider, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider]);

  useEffect(() => {
    if (Platform.OS !== "web" || !current?.audioUrl || current.provider === "spotify") return;
    const g = globalThis as unknown as {
      Audio?: new (src: string) => { pause: () => void; play: () => Promise<void>; src: string };
    };
    if (!g.Audio) return;
    if (!webAudioRef.current) {
      webAudioRef.current = new g.Audio(current.audioUrl);
    } else if (webAudioRef.current.src !== current.audioUrl) {
      webAudioRef.current.src = current.audioUrl;
    }
    if (playing) {
      void webAudioRef.current.play().catch(() => setPlaying(false));
    } else {
      webAudioRef.current.pause();
    }
    return () => {
      webAudioRef.current?.pause();
    };
  }, [current?.audioUrl, current?.provider, playing]);

  const handlePlayStream = () => {
    if (!current) return;
    if (current.provider === "spotify") {
      void Linking.openURL(`https://open.spotify.com/track/${current.externalId}`);
      return;
    }
    if (Platform.OS === "web") {
      setPlaying((p) => !p);
      return;
    }
    if (current.audioUrl) {
      void Linking.openURL(current.audioUrl);
      notify("OPENING AUDIO STREAM");
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <HwModule dark style={{ gap: 10 }}>
          <HwUnitHeader
            code="TAP-08"
            label="STEREO TAPE DECK"
            ledColor={playing ? HW_COLORS.mint : "#FF7B29"}
            dark
            right={
              <HwKeycap
                variant="dark"
                label="Back"
                onPress={() => router.back()}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9 }}
              />
            }
          />
          <Text style={styles.heading}>Music Room</Text>

          <HwWell dark style={styles.row}>
            <HwKeycap
              label="Jamendo MP3"
              variant={provider === "jamendo" ? "orange" : "dark"}
              onPress={() => setProvider("jamendo")}
              style={{ flex: 1, paddingVertical: 7 }}
              textStyle={{ fontSize: 9.5 }}
            />
            <HwKeycap
              label="Spotify"
              variant={provider === "spotify" ? "orange" : "dark"}
              onPress={() => setProvider("spotify")}
              style={{ flex: 1, paddingVertical: 7 }}
              textStyle={{ fontSize: 9.5 }}
            />
          </HwWell>
        </HwModule>

        {notice && (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        )}

        {/* Deck OLED */}
        <HwModule dark style={{ gap: 12 }}>
          <HwLcd style={{ gap: 6 }}>
            <Text style={styles.kicker}>
              {current
                ? `TRK ${String(activeIdx + 1).padStart(2, "0")}/${String(tracks.length).padStart(2, "0")} // ${playing ? "PLAYING" : "STANDBY"}`
                : searching
                  ? "TUNING..."
                  : "NO TAPE LOADED"}
            </Text>
            <Text style={styles.trackTitle} numberOfLines={2}>
              {current?.title ?? "Search tracks below"}
            </Text>
            <Text style={styles.trackArtist} numberOfLines={1}>
              {current ? `${current.artist} · ${formatSec(current.durationSec)}` : provider.toUpperCase()}
            </Text>
          </HwLcd>

          <View style={styles.row}>
            <HwKeycap
              variant="dark"
              label="Prev"
              onPress={() => {
                if (!tracks.length) return;
                setActiveIdx((i) => (i - 1 + tracks.length) % tracks.length);
              }}
              style={{ paddingHorizontal: 16 }}
            />
            <HwKeycap
              variant="orange"
              label={
                current?.provider === "spotify"
                  ? "Open Spotify"
                  : playing
                    ? "Pause"
                    : Platform.OS === "web"
                      ? "Play"
                      : "Stream MP3"
              }
              disabled={!current}
              onPress={handlePlayStream}
              style={{ flex: 1 }}
            />
            <HwKeycap
              variant="dark"
              label="Next"
              onPress={() => {
                if (!tracks.length) return;
                setActiveIdx((i) => (i + 1) % tracks.length);
              }}
              style={{ paddingHorizontal: 16 }}
            />
          </View>

          <View style={styles.row}>
            <HwWell dark style={{ flex: 1, paddingHorizontal: 10, paddingVertical: 7 }}>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={`Search ${provider}...`}
                placeholderTextColor="#6A6962"
                style={styles.input}
                onSubmitEditing={() => void loadTracks(provider, query)}
              />
            </HwWell>
            <HwKeycap
              variant="dark"
              label={searching ? "..." : "Find"}
              onPress={() => void loadTracks(provider, query)}
            />
          </View>
        </HwModule>

        <HwModule dark style={{ gap: 8 }}>
          <HwUnitHeader code="REEL" label={`${tracks.length} TRACKS`} ledColor="#FF7B29" dark />
          <HwWell dark style={{ gap: 6 }}>
            {tracks.map((t, idx) => (
              <HwKeycap
                key={t.id}
                variant={idx === activeIdx ? "orange" : "dark"}
                onPress={() => {
                  setActiveIdx(idx);
                  if (Platform.OS === "web" && t.provider !== "spotify") setPlaying(true);
                }}
                style={styles.reelRow}
              >
                <View style={styles.reelInner}>
                  <Text style={styles.reelNum}>{String(idx + 1).padStart(2, "0")}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reelTitle} numberOfLines={1}>
                      {t.title}
                    </Text>
                    <Text style={styles.reelArtist} numberOfLines={1}>
                      {t.artist}
                    </Text>
                  </View>
                  <Text style={styles.reelNum}>{formatSec(t.durationSec)}</Text>
                </View>
              </HwKeycap>
            ))}
          </HwWell>
        </HwModule>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HW_COLORS.graphite },
  scroll: { padding: 14, gap: 14, maxWidth: 1440, width: "100%", alignSelf: "center" },
  heading: { fontSize: 25, fontWeight: "800", letterSpacing: -0.5, color: HW_COLORS.silk },
  row: { flexDirection: "row", gap: 6, alignItems: "center" },
  noticeBox: {
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#FF7B29",
    backgroundColor: "#1E1C1A",
    padding: 12,
  },
  noticeText: { fontFamily: MONO_FONT, fontSize: 10.5, color: "#E0DBD0", lineHeight: 16 },
  kicker: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.mint, letterSpacing: 1.5 },
  trackTitle: { fontSize: 22, fontWeight: "800", color: HW_COLORS.lcdText },
  trackArtist: { fontFamily: MONO_FONT, fontSize: 10.5, color: HW_COLORS.lcdMuted },
  input: { fontSize: 14, color: HW_COLORS.silk, fontFamily: MONO_FONT },
  reelRow: { paddingVertical: 10, paddingHorizontal: 10 },
  reelInner: { flexDirection: "row", alignItems: "center", gap: 10, width: "100%" },
  reelNum: { fontFamily: MONO_FONT, fontSize: 10, color: HW_COLORS.silk, fontWeight: "700" },
  reelTitle: { fontSize: 13.5, fontWeight: "700", color: "#FFFFFF" },
  reelArtist: { fontSize: 11, color: "rgba(255,255,255,0.72)" },
});
