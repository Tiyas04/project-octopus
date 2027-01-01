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
import { HW_COLORS } from "@dayspace/shared";
import {
  HwKeycap,
  HwLcd,
  HwModule,
  HwTicket,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

export default function ChillScreen() {
  const router = useRouter();
  const { client, snapshot, loading, refresh, notify } = useAppData();
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState("20");
  const [pickedId, setPickedId] = useState<string | null>(null);

  const items = snapshot?.chillActivities ?? [];
  const picked = items.find((i) => i.id === pickedId) ?? items[0];

  const drawRandom = () => {
    if (!items.length) return;
    const next = items[Math.floor(Math.random() * items.length)];
    if (next) setPickedId(next.id);
  };

  const addReset = async () => {
    if (!title.trim()) return;
    await client.createChillActivity({
      title: title.trim(),
      description: "Low-pressure personal reset.",
      moods: ["Tired"],
      durationMinutes: Math.max(5, Number(minutes) || 20),
      energy: "low",
      setting: "indoor",
      category: "Rest",
    });
    setTitle("");
    await refresh();
    notify("PRESET STORED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="RDO-10"
            label="POCKET TUNER"
            ledColor="#2C8A78"
            right={
              <HwKeycap
                label="Back"
                onPress={() => router.back()}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9 }}
              />
            }
          />
          <Text style={styles.heading}>Chill Zone</Text>

          {picked && (
            <HwLcd style={{ gap: 6 }}>
              <Text style={styles.kicker}>TUNED {"//"} {picked.durationMinutes} MIN</Text>
              <Text style={styles.pickTitle}>{picked.title}</Text>
              <Text style={styles.pickSub}>{picked.description}</Text>
            </HwLcd>
          )}

          <HwKeycap variant="dark" label="Tune Random" onPress={drawRandom} />

          <HwWell style={{ gap: 8 }}>
            <View style={styles.row}>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Add a quiet reset..."
                style={[styles.wellInput, { flex: 1 }]}
              />
              <TextInput
                value={minutes}
                onChangeText={setMinutes}
                keyboardType="number-pad"
                placeholder="Min"
                style={[styles.wellInput, { width: 60 }]}
              />
            </View>
            <HwKeycap
              variant="orange"
              label="+ Store Preset"
              disabled={!title.trim()}
              onPress={() => void addReset()}
            />
          </HwWell>
        </HwModule>

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="BANK" label={`${items.length} PRESETS`} ledColor="#2C8A78" />
          <HwWell style={{ gap: 8 }}>
            {items.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text style={styles.empty}>{"//"} BANK EMPTY</Text>
              </HwTicket>
            ) : (
              items.map((act) => (
                <HwTicket key={act.id} style={styles.cardRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.meta}>
                      {act.category.toUpperCase()} · {act.durationMinutes}M
                    </Text>
                    <Text style={styles.title}>{act.title}</Text>
                  </View>
                  <HwKeycap
                    label={act.saved ? "Saved" : "Save"}
                    variant={act.saved ? "dark" : "light"}
                    onPress={async () => {
                      await client.toggleChillSaved(act.id);
                      await refresh();
                    }}
                    style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                    textStyle={{ fontSize: 9 }}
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
  heading: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5, color: HW_COLORS.ink },
  kicker: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.mint, letterSpacing: 1.5 },
  pickTitle: { fontSize: 20, fontWeight: "800", color: HW_COLORS.lcdText },
  pickSub: { fontSize: 12.5, color: HW_COLORS.lcdMuted },
  row: { flexDirection: "row", gap: 6 },
  wellInput: {
    backgroundColor: HW_COLORS.ticket,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.16)",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: HW_COLORS.ink,
  },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  cardRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  meta: { fontFamily: MONO_FONT, fontSize: 9, color: "#2C8A78", fontWeight: "700" },
  title: { fontSize: 15, fontWeight: "700", color: HW_COLORS.ink },
});
