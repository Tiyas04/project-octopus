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
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

const COLORS = [HW_COLORS.cobalt, "#1F5E5B", HW_COLORS.orange, HW_COLORS.olive, "#7C5332"];

export default function PlannerScreen() {
  const { client, snapshot, loading, refresh, notify } = useAppData();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("15:00");
  const [endTime, setEndTime] = useState("16:30");
  const [category, setCategory] = useState("Deep Work");
  const [colorHex, setColorHex] = useState<string>(COLORS[0]);
  const [saving, setSaving] = useState(false);

  const events = [...(snapshot?.events ?? [])].sort((a, b) => a.startAt.localeCompare(b.startAt));

  const addBlock = async () => {
    const clean = title.trim();
    if (!clean || saving) return;
    setSaving(true);
    try {
      await client.createEvent({
        title: clean,
        calendarDate: date.trim(),
        startTime: startTime.trim(),
        endTime: endTime.trim(),
        category: category.trim() || "Focus",
        colorHex,
      });
      setTitle("");
      await refresh();
      notify("BLOCK PLOTTED");
    } finally {
      setSaving(false);
    }
  };

  const removeBlock = async (eventId: string) => {
    await client.deleteEvent(eventId);
    await refresh();
    notify("BLOCK REMOVED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <HwTopBar code="CAL-02" label="Planner" ledColor={HW_COLORS.cobalt} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="CAL-02" label="PLOTTER GRID" ledColor={HW_COLORS.cobalt} />
          <Text style={styles.heading}>Planner</Text>

          <HwWell style={{ gap: 8 }}>
            <HwTicket style={{ paddingVertical: 8 }}>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Block title..."
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
              />
            </HwTicket>

            <View style={styles.row}>
              <HwTicket style={[styles.halfInput, { flex: 1.3 }]}>
                <Text style={styles.miniLabel}>DATE</Text>
                <TextInput value={date} onChangeText={setDate} style={styles.monoInput} />
              </HwTicket>
              <HwTicket style={styles.halfInput}>
                <Text style={styles.miniLabel}>START</Text>
                <TextInput value={startTime} onChangeText={setStartTime} style={styles.monoInput} />
              </HwTicket>
              <HwTicket style={styles.halfInput}>
                <Text style={styles.miniLabel}>END</Text>
                <TextInput value={endTime} onChangeText={setEndTime} style={styles.monoInput} />
              </HwTicket>
            </View>

            <View style={styles.row}>
              <HwTicket style={[styles.halfInput, { flex: 1 }]}>
                <Text style={styles.miniLabel}>CATEGORY</Text>
                <TextInput value={category} onChangeText={setCategory} style={styles.monoInput} />
              </HwTicket>
              <View style={styles.colorRow}>
                {COLORS.map((hex) => (
                  <HwKeycap
                    key={hex}
                    onPress={() => setColorHex(hex)}
                    style={[
                      styles.swatch,
                      { backgroundColor: hex, borderColor: colorHex === hex ? "#18191B" : "transparent" },
                    ]}
                    label=""
                  >
                    <View />
                  </HwKeycap>
                ))}
              </View>
            </View>

            <HwKeycap
              variant="orange"
              label={saving ? "PLOTTING..." : "+ PLOT BLOCK"}
              disabled={saving || !title.trim()}
              onPress={() => void addBlock()}
            />
          </HwWell>
        </HwModule>

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="AGENDA"
            label={`${events.length} BLOCKS`}
            ledColor={HW_COLORS.cobalt}
          />
          <HwWell style={{ gap: 8 }}>
            {events.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 24 }}>
                <Text style={styles.empty}>{"//"} NO BLOCKS PLOTTED</Text>
              </HwTicket>
            ) : (
              events.map((evt) => (
                <HwTicket key={evt.id} style={styles.eventRow}>
                  <View style={[styles.stripe, { backgroundColor: evt.colorHex }]} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.eventMeta}>
                      {evt.calendarDate} {"//"} {evt.category.toUpperCase()}
                    </Text>
                    <Text style={styles.eventTitle}>{evt.title}</Text>
                    {evt.location ? <Text style={styles.eventLoc}>{evt.location}</Text> : null}
                  </View>
                  <HwKeycap
                    label="Del"
                    onPress={() => void removeBlock(evt.id)}
                    style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                    textStyle={{ fontSize: 9.5, color: HW_COLORS.orange }}
                  />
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
  input: { fontSize: 15, fontWeight: "600", color: HW_COLORS.ink },
  row: { flexDirection: "row", gap: 6, alignItems: "center" },
  halfInput: { flex: 1, paddingVertical: 6, paddingHorizontal: 8 },
  miniLabel: { fontFamily: MONO_FONT, fontSize: 8, letterSpacing: 1.2, color: HW_COLORS.subtle },
  monoInput: { fontFamily: MONO_FONT, fontSize: 12, fontWeight: "600", color: HW_COLORS.ink, marginTop: 2 },
  colorRow: { flexDirection: "row", gap: 4 },
  swatch: { width: 26, height: 34, paddingHorizontal: 0, paddingVertical: 0, borderWidth: 2 },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  eventRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  stripe: { width: 5, height: 42, borderRadius: 2 },
  eventMeta: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.muted },
  eventTitle: { fontSize: 15, fontWeight: "700", color: HW_COLORS.ink },
  eventLoc: { fontSize: 12, color: HW_COLORS.muted },
});
