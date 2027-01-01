import React, { useState } from "react";
import {
  Image,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  HW_COLORS,
  type EntertainmentSearchHit,
  type WatchStatus,
} from "@dayspace/shared";
import {
  HwKeycap,
  HwModule,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

const STATUS_TABS: { id: "ALL" | WatchStatus; label: string }[] = [
  { id: "ALL", label: "ALL" },
  { id: "WATCHING", label: "LIVE" },
  { id: "WANT_TO_WATCH", label: "QUEUE" },
  { id: "COMPLETED", label: "SEEN" },
];

export default function CinemaScreen() {
  const router = useRouter();
  const { client, snapshot, loading, refresh, notify } = useAppData();

  const [filter, setFilter] = useState<"ALL" | WatchStatus>("ALL");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [hits, setHits] = useState<EntertainmentSearchHit[]>([]);

  const list = (snapshot?.watchlist ?? []).filter((w) =>
    filter === "ALL" ? true : w.status === filter
  );

  const search = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const data = await client.searchEntertainment(query.trim());
      setHits(data.results);
    } finally {
      setSearching(false);
    }
  };

  const addItem = async (item: EntertainmentSearchHit) => {
    await client.saveWatchlistItem({
      ...item,
      userRating: null,
      review: "",
      status: "WANT_TO_WATCH",
    });
    await refresh();
    notify(`QUEUED "${item.title.toUpperCase()}"`);
  };

  const cycleStatus = async (id: string, next: WatchStatus) => {
    const existing = snapshot?.watchlist.find((w) => w.id === id);
    if (!existing) return;
    await client.saveWatchlistItem({ ...existing, status: next });
    await refresh();
  };

  const bumpEpisode = async (id: string) => {
    const existing = snapshot?.watchlist.find((w) => w.id === id);
    if (!existing) return;
    const ep = (existing.currentEpisode ?? 0) + 1;
    await client.saveWatchlistItem({ ...existing, currentEpisode: ep });
    await refresh();
    notify(`EPISODE ${ep} LOGGED`);
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule dark style={{ gap: 10 }}>
          <HwUnitHeader
            code="CRT-07"
            label="SCREENING MONITOR · TMDB"
            ledColor={HW_COLORS.ruby}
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
          <Text style={styles.heading}>Cinema &amp; TV</Text>

          <View style={styles.row}>
            <HwWell dark style={{ flex: 1, paddingHorizontal: 10, paddingVertical: 7 }}>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search TMDB..."
                placeholderTextColor="#6A6962"
                style={styles.input}
                onSubmitEditing={() => void search()}
              />
            </HwWell>
            <HwKeycap
              variant="orange"
              label={searching ? "..." : "Find"}
              onPress={() => void search()}
            />
          </View>
        </HwModule>

        {hits.length > 0 && (
          <HwModule dark style={{ gap: 10 }}>
            <HwUnitHeader code="TMDB" label={`${hits.length} MATCHES`} ledColor={HW_COLORS.ruby} dark />
            <HwWell dark style={{ gap: 8 }}>
              {hits.slice(0, 8).map((item) => (
                <View key={item.externalId} style={styles.itemCard}>
                  {item.posterUrl.startsWith("http") ? (
                    <Image source={{ uri: item.posterUrl }} style={styles.poster} />
                  ) : null}
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.meta}>
                      {item.type} · {item.releaseYear} · ★ {item.ratingAvg}
                    </Text>
                    <Text style={styles.title} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <HwKeycap
                      variant="orange"
                      label="+ Queue"
                      onPress={() => void addItem(item)}
                      style={{ alignSelf: "flex-start", paddingVertical: 5, paddingHorizontal: 12 }}
                      textStyle={{ fontSize: 9 }}
                    />
                  </View>
                </View>
              ))}
            </HwWell>
          </HwModule>
        )}

        <HwWell dark style={styles.row}>
          {STATUS_TABS.map((t) => (
            <HwKeycap
              key={t.id}
              variant={filter === t.id ? "orange" : "dark"}
              label={t.label}
              onPress={() => setFilter(t.id)}
              style={{ flex: 1, paddingVertical: 6, paddingHorizontal: 4 }}
              textStyle={{ fontSize: 9 }}
            />
          ))}
        </HwWell>

        <HwModule dark style={{ gap: 10 }}>
          <HwUnitHeader code="LIST" label={`${filter} (${list.length})`} ledColor={HW_COLORS.ruby} dark />
          <HwWell dark style={{ gap: 8 }}>
            {list.length === 0 ? (
              <Text style={styles.empty}>{"//"} QUEUE EMPTY — SEARCH TMDB ABOVE</Text>
            ) : (
              list.map((entry) => (
                <View key={entry.id} style={styles.itemCard}>
                  {entry.posterUrl.startsWith("http") ? (
                    <Image source={{ uri: entry.posterUrl }} style={styles.poster} />
                  ) : null}
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={styles.meta}>
                      {entry.type} · {entry.releaseYear} · ★ {entry.userRating ?? entry.ratingAvg}
                    </Text>
                    <Text style={styles.title} numberOfLines={2}>
                      {entry.title}
                    </Text>
                    <View style={styles.rowWrap}>
                      <HwKeycap
                        variant={entry.status === "WATCHING" ? "orange" : "dark"}
                        label="Live"
                        onPress={() => void cycleStatus(entry.id, "WATCHING")}
                        style={styles.miniBtn}
                        textStyle={{ fontSize: 8.5 }}
                      />
                      <HwKeycap
                        variant={entry.status === "COMPLETED" ? "orange" : "dark"}
                        label="Seen"
                        onPress={() => void cycleStatus(entry.id, "COMPLETED")}
                        style={styles.miniBtn}
                        textStyle={{ fontSize: 8.5 }}
                      />
                      {entry.type === "SERIES" && (
                        <HwKeycap
                          variant="dark"
                          label={`E${entry.currentEpisode ?? 0} +1`}
                          onPress={() => void bumpEpisode(entry.id)}
                          style={styles.miniBtn}
                          textStyle={{ fontSize: 8.5, color: HW_COLORS.mint }}
                        />
                      )}
                    </View>
                  </View>
                </View>
              ))
            )}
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
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  input: { fontSize: 14, color: HW_COLORS.silk, fontFamily: MONO_FONT },
  empty: { fontFamily: MONO_FONT, fontSize: 10, color: HW_COLORS.silkMuted, textAlign: "center", paddingVertical: 20 },
  itemCard: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#1B1E22",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 10,
  },
  poster: { width: 62, height: 92, borderRadius: 4, backgroundColor: "#0D0E11" },
  meta: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.ruby, fontWeight: "700" },
  title: { fontSize: 15, fontWeight: "700", color: HW_COLORS.silk },
  miniBtn: { paddingVertical: 5, paddingHorizontal: 10 },
});
