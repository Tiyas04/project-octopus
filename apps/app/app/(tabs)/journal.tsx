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
import { HW_COLORS } from "@dayspace/shared";
import {
  DISPLAY_FONT,
  HwKeycap,
  HwModule,
  HwTicket,
  HwTopBar,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
  SERIF_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

const MOODS = ["Serene", "Inspired", "Reflective", "Grateful", "Curious", "Tired"];

export default function JournalScreen() {
  const { client, snapshot, loading, refresh, notify } = useAppData();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("Reflective");
  const [saving, setSaving] = useState(false);

  const entries = snapshot?.journal ?? [];
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;

  const saveEntry = async (isDraft: boolean) => {
    if (!title.trim() || !content.trim() || saving) return;
    setSaving(true);
    try {
      await client.saveJournalEntry({
        title: title.trim(),
        content: content.trim(),
        mood,
        entryDate: new Date().toISOString().slice(0, 10),
        isDraft,
      });
      setTitle("");
      setContent("");
      await refresh();
      notify(isDraft ? "DRAFT SAVED PRIVATELY" : "PAGE SEALED PRIVATELY");
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (id: string) => {
    await client.deleteJournalEntry(id);
    await refresh();
    notify("PAGE REMOVED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <HwTopBar code="FOL-05" label="Journal Studio" ledColor={HW_COLORS.terracotta} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="FOL-05"
            label={`PRIVATE FOLIO · ${words} WDS`}
            ledColor={HW_COLORS.terracotta}
          />
          <Text style={styles.heading}>Journal Studio</Text>

          <HwWell paper style={styles.paperSheet}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Untitled entry..."
              placeholderTextColor="#A59D8E"
              style={styles.paperTitle}
            />
            <View style={styles.moodRow}>
              {MOODS.map((m) => (
                <HwKeycap
                  key={m}
                  label={m}
                  variant={mood === m ? "orange" : "light"}
                  onPress={() => setMood(m)}
                  style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                  textStyle={{ fontSize: 9 }}
                />
              ))}
            </View>
            <TextInput
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
              placeholder="Write without an audience..."
              placeholderTextColor="#A59D8E"
              style={styles.paperBody}
            />
          </HwWell>

          <View style={styles.btnRow}>
            <HwKeycap
              label="Save Draft"
              disabled={saving || !title.trim() || !content.trim()}
              onPress={() => void saveEntry(true)}
              style={{ flex: 1 }}
            />
            <HwKeycap
              variant="orange"
              label={saving ? "SEALING..." : "Seal Page"}
              disabled={saving || !title.trim() || !content.trim()}
              onPress={() => void saveEntry(false)}
              style={{ flex: 1 }}
            />
          </View>
        </HwModule>

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="ARCHIVE"
            label={`${entries.length} PAGES`}
            ledColor={HW_COLORS.terracotta}
          />
          <HwWell style={{ gap: 8 }}>
            {entries.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text style={styles.empty}>{"//"} NO PRIVATE PAGES YET</Text>
              </HwTicket>
            ) : (
              entries.map((entry) => (
                <HwTicket key={entry.id} style={{ gap: 6 }}>
                  <View style={styles.entryMetaRow}>
                    <Text style={styles.entryMeta}>
                      {entry.entryDate} {"//"} {entry.mood.toUpperCase()}
                      {entry.isDraft ? " · DRAFT" : ""}
                    </Text>
                    <HwKeycap
                      label="Del"
                      onPress={() => void removeEntry(entry.id)}
                      style={{ paddingVertical: 3, paddingHorizontal: 8 }}
                      textStyle={{ fontSize: 8.5, color: HW_COLORS.orange }}
                    />
                  </View>
                  <Text style={styles.entryTitle}>{entry.title}</Text>
                  <Text style={styles.entryExcerpt} numberOfLines={3}>
                    {entry.excerpt || entry.content}
                  </Text>
                </HwTicket>
              ))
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
  heading: { fontFamily: DISPLAY_FONT, fontSize: 28, fontWeight: "700", letterSpacing: -0.6, color: HW_COLORS.ink },
  paperSheet: {
    padding: 18,
    gap: 12,
  },
  paperTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 26,
    fontWeight: "400",
    color: HW_COLORS.ink,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(24,25,27,0.14)",
    paddingBottom: 8,
  },
  moodRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  paperBody: {
    fontFamily: SERIF_FONT,
    minHeight: 170,
    fontSize: 16,
    lineHeight: 26,
    color: "#2A2622",
  },
  btnRow: { flexDirection: "row", gap: 8 },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  entryMetaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  entryMeta: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.terracotta, fontWeight: "700" },
  entryTitle: { fontSize: 17, fontWeight: "700", color: HW_COLORS.ink },
  entryExcerpt: { fontSize: 13, lineHeight: 19, color: HW_COLORS.muted },
});
