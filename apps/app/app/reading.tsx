import React, { useState } from "react";
import {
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
  type BookSearchHit,
  type ReadingStatus,
} from "@dayspace/shared";
import {
  HwKeycap,
  HwModule,
  HwTicket,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

export default function ReadingScreen() {
  const router = useRouter();
  const { client, snapshot, loading, refresh, notify } = useAppData();

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [hits, setHits] = useState<BookSearchHit[]>([]);

  const books = snapshot?.books ?? [];

  const search = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const data = await client.searchBooks(query.trim());
      setHits(data.results);
    } finally {
      setSearching(false);
    }
  };

  const shelve = async (hit: BookSearchHit) => {
    await client.saveBook({
      ...hit,
      currentPage: 0,
      status: "WANT_TO_READ",
      rating: null,
      review: "",
      quotes: [],
      notes: [],
    });
    await refresh();
    notify(`SHELVED "${hit.title.toUpperCase()}"`);
  };

  const logPages = async (bookId: string, delta: number) => {
    const existing = books.find((b) => b.id === bookId);
    if (!existing) return;
    const nextPage = Math.max(0, Math.min(existing.pageCount, existing.currentPage + delta));
    const nextStatus: ReadingStatus =
      nextPage >= existing.pageCount ? "COMPLETED" : "CURRENTLY_READING";
    await client.saveBook({ ...existing, currentPage: nextPage, status: nextStatus });
    await refresh();
    notify(nextStatus === "COMPLETED" ? "BOOK FINISHED" : `+${delta} PAGES`);
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="LIB-09"
            label="CARD CATALOGUE · OPEN LIBRARY"
            ledColor="#7C5332"
            right={
              <HwKeycap
                label="Back"
                onPress={() => router.back()}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9 }}
              />
            }
          />
          <Text style={styles.heading}>Reading Room</Text>

          <View style={styles.row}>
            <HwWell style={{ flex: 1, paddingHorizontal: 10, paddingVertical: 7 }}>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search Open Library..."
                placeholderTextColor={HW_COLORS.subtle}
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
          <HwModule style={{ gap: 10 }}>
            <HwUnitHeader code="CAT" label={`${hits.length} MATCHES`} ledColor="#7C5332" />
            <HwWell style={{ gap: 8 }}>
              {hits.slice(0, 8).map((hit) => (
                <HwTicket key={hit.externalId} style={styles.cardRow}>
                  <View style={[styles.swatchBar, { backgroundColor: hit.coverAccent }]} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.title} numberOfLines={2}>
                      {hit.title}
                    </Text>
                    <Text style={styles.sub}>{hit.authors.join(", ")}</Text>
                    <Text style={styles.meta}>
                      {hit.publishYear || "—"} · {hit.pageCount} pp.
                    </Text>
                  </View>
                  <HwKeycap
                    variant="orange"
                    label="Shelve"
                    onPress={() => void shelve(hit)}
                    style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                    textStyle={{ fontSize: 9 }}
                  />
                </HwTicket>
              ))}
            </HwWell>
          </HwModule>
        )}

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="SHELF" label={`${books.length} VOLUMES`} ledColor="#7C5332" />
          <HwWell style={{ gap: 8 }}>
            {books.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text style={styles.empty}>{"//"} SEARCH OPEN LIBRARY TO SHELVE BOOKS</Text>
              </HwTicket>
            ) : (
              books.map((book) => {
                const pct = Math.round((book.currentPage / Math.max(1, book.pageCount)) * 100);
                return (
                  <HwTicket key={book.id} style={{ gap: 10 }}>
                    <View style={styles.cardRow}>
                      <View style={[styles.spine, { backgroundColor: book.coverAccent }]}>
                        <Text style={styles.spineYear}>{book.publishYear}</Text>
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={styles.meta}>{book.status.replaceAll("_", " ")}</Text>
                        <Text style={styles.title}>{book.title}</Text>
                        <Text style={styles.sub}>{book.authors.join(", ")}</Text>
                        <Text style={styles.meta}>
                          PG {book.currentPage} / {book.pageCount} ({pct}%)
                        </Text>
                      </View>
                    </View>
                    <View style={styles.barRow}>
                      {Array.from({ length: 12 }).map((_, i) => (
                        <View
                          key={i}
                          style={[
                            styles.barSeg,
                            {
                              backgroundColor:
                                (i + 1) * (100 / 12) <= pct ? book.coverAccent : "#E5E2D9",
                            },
                          ]}
                        />
                      ))}
                    </View>
                    {book.status !== "COMPLETED" && (
                      <View style={styles.row}>
                        <HwKeycap
                          label="+15 PP"
                          onPress={() => void logPages(book.id, 15)}
                          style={{ flex: 1, paddingVertical: 7 }}
                          textStyle={{ fontSize: 9.5 }}
                        />
                        <HwKeycap
                          variant="dark"
                          label="+30 PP"
                          onPress={() => void logPages(book.id, 30)}
                          style={{ flex: 1, paddingVertical: 7 }}
                          textStyle={{ fontSize: 9.5 }}
                        />
                      </View>
                    )}
                  </HwTicket>
                );
              })
            )}
          </HwWell>
        </HwModule>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "transparent" },
  scroll: { padding: 14, gap: 14, maxWidth: 1440, width: "100%", alignSelf: "center" },
  heading: { fontSize: 25, fontWeight: "800", letterSpacing: -0.5, color: HW_COLORS.ink },
  row: { flexDirection: "row", gap: 6, alignItems: "center" },
  input: { fontSize: 14, fontWeight: "600", color: HW_COLORS.ink },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.4, color: HW_COLORS.subtle },
  cardRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  swatchBar: { width: 6, height: 52, borderRadius: 3 },
  spine: { width: 34, height: 68, borderRadius: 4, padding: 4, justifyContent: "space-between" },
  spineYear: { fontFamily: MONO_FONT, fontSize: 8, color: "#F4F1EA", fontWeight: "700" },
  meta: { fontFamily: MONO_FONT, fontSize: 9, fontWeight: "700", color: "#7C5332" },
  title: { fontSize: 15.5, fontWeight: "700", color: HW_COLORS.ink },
  sub: { fontSize: 12, color: HW_COLORS.muted },
  barRow: { flexDirection: "row", gap: 3 },
  barSeg: { flex: 1, height: 8, borderRadius: 2, borderWidth: 1, borderColor: "rgba(24,25,27,0.1)" },
});
