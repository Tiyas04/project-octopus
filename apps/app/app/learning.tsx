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

export default function LearningScreen() {
  const router = useRouter();
  const { client, snapshot, loading, refresh, notify } = useAppData();
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [hours, setHours] = useState("20");

  const goals = snapshot?.learningGoals ?? [];
  const totalHours = goals.reduce((sum, g) => sum + g.loggedHours, 0);

  const addGoal = async () => {
    if (!title.trim()) return;
    await client.createLearningGoal({
      title: title.trim(),
      topic: topic.trim() || "General",
      targetHours: Math.max(1, Number(hours) || 20),
      notes: "",
    });
    setTitle("");
    setTopic("");
    await refresh();
    notify("DOSSIER INSERTED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="LAB-12"
            label="LEARNING & SKILLS"
            ledColor="#49509A"
            right={
              <HwKeycap
                label="Back"
                onPress={() => router.back()}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9 }}
              />
            }
          />
          <Text style={styles.heading}>Study Lab</Text>
          <HwLcd style={styles.lcdRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.lcdLabel}>DOSSIERS</Text>
              <Text style={[styles.lcdVal, { color: HW_COLORS.lcdText }]}>
                {String(goals.length).padStart(2, "0")}
              </Text>
            </View>
            <View style={styles.lcdDiv} />
            <View style={{ flex: 1 }}>
              <Text style={styles.lcdLabel}>HOURS</Text>
              <Text style={styles.lcdVal}>{totalHours.toFixed(1)}h</Text>
            </View>
          </HwLcd>

          <HwWell style={{ gap: 8 }}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="What are you learning?"
              style={styles.wellInput}
            />
            <View style={styles.row}>
              <TextInput
                value={topic}
                onChangeText={setTopic}
                placeholder="Topic"
                style={[styles.wellInput, { flex: 1 }]}
              />
              <TextInput
                value={hours}
                onChangeText={setHours}
                keyboardType="number-pad"
                placeholder="Hrs"
                style={[styles.wellInput, { width: 72 }]}
              />
            </View>
            <HwKeycap
              variant="orange"
              label="+ Start Dossier"
              disabled={!title.trim()}
              onPress={() => void addGoal()}
            />
          </HwWell>
        </HwModule>

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="ACTIVE" label={`${goals.length} LABS`} ledColor="#49509A" />
          <HwWell style={{ gap: 8 }}>
            {goals.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text style={styles.empty}>{"//"} NO DOSSIERS YET</Text>
              </HwTicket>
            ) : (
              goals.map((g) => (
                <HwTicket key={g.id} style={{ gap: 10 }}>
                  <View style={styles.headRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.meta}>{g.topic.toUpperCase()}</Text>
                      <Text style={styles.title}>{g.title}</Text>
                    </View>
                    <Text style={styles.pct}>{g.progressPct}%</Text>
                  </View>
                  <View style={styles.barRow}>
                    {Array.from({ length: 12 }).map((_, i) => (
                      <View
                        key={i}
                        style={[
                          styles.barSeg,
                          {
                            backgroundColor:
                              (i + 1) * (100 / 12) <= g.progressPct ? "#49509A" : "#E5E2D9",
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <View style={styles.row}>
                    <HwKeycap
                      variant="dark"
                      label="+30m"
                      onPress={async () => {
                        await client.logLearningMinutes(g.id, 30);
                        await refresh();
                        notify("LOGGED +30M");
                      }}
                      style={{ flex: 1, paddingVertical: 7 }}
                    />
                    <HwKeycap
                      label="+60m"
                      onPress={async () => {
                        await client.logLearningMinutes(g.id, 60);
                        await refresh();
                        notify("LOGGED +60M");
                      }}
                      style={{ flex: 1, paddingVertical: 7 }}
                    />
                    <HwKeycap
                      label="Del"
                      onPress={async () => {
                        await client.deleteLearningGoal(g.id);
                        await refresh();
                        notify("DELETED");
                      }}
                      style={{ paddingVertical: 7, paddingHorizontal: 12 }}
                      textStyle={{ color: HW_COLORS.orange }}
                    />
                  </View>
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
  lcdRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  lcdDiv: { width: 1, height: 36, backgroundColor: "rgba(44,224,160,0.2)" },
  lcdLabel: { fontFamily: MONO_FONT, fontSize: 8.5, letterSpacing: 1.4, color: HW_COLORS.lcdMuted },
  lcdVal: { fontFamily: MONO_FONT, fontSize: 26, fontWeight: "700", color: HW_COLORS.mint },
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
  row: { flexDirection: "row", gap: 6 },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  headRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  meta: { fontFamily: MONO_FONT, fontSize: 9, fontWeight: "700", color: "#49509A" },
  title: { fontSize: 16, fontWeight: "700", color: HW_COLORS.ink },
  pct: { fontFamily: MONO_FONT, fontSize: 15, fontWeight: "700", color: "#49509A" },
  barRow: { flexDirection: "row", gap: 3 },
  barSeg: { flex: 1, height: 8, borderRadius: 2, borderWidth: 1, borderColor: "rgba(24,25,27,0.1)" },
});
