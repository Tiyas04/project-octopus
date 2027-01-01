import React, { useMemo, useState } from "react";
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
  HwLcd,
  HwModule,
  HwTicket,
  HwTopBar,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

export default function GrowthScreen() {
  const { client, snapshot, loading, refresh, notify } = useAppData();
  const [habitTitle, setHabitTitle] = useState("");
  const [goalTitle, setGoalTitle] = useState("");

  const { today, week } = useMemo(() => {
    const now = new Date();
    const todayIso = now.toISOString().slice(0, 10);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (6 - i));
      return {
        iso: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString("en-US", { weekday: "narrow" }),
      };
    });
    return { today: todayIso, week: days };
  }, []);

  const habits = snapshot?.habits ?? [];
  const goals = snapshot?.goals ?? [];
  const totalStreaks = habits.reduce((sum, h) => sum + h.streak, 0);

  const addHabit = async () => {
    if (!habitTitle.trim()) return;
    await client.createHabit({ title: habitTitle.trim() });
    setHabitTitle("");
    await refresh();
    notify("RITUAL ADDED");
  };

  const toggleDate = async (habitId: string, date: string) => {
    await client.toggleHabitCheckIn(habitId, date);
    await refresh();
  };

  const addGoal = async () => {
    if (!goalTitle.trim()) return;
    await client.createGoal({ title: goalTitle.trim() });
    setGoalTitle("");
    await refresh();
    notify("GOAL INSERTED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <HwTopBar code="LOG-04" label="Growth Space" ledColor={HW_COLORS.olive} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="LOG-04" label="PUNCH CARD" ledColor={HW_COLORS.olive} />
          <Text style={styles.heading}>Growth Space</Text>
          <HwLcd style={styles.lcdRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.lcdLabel}>TOTAL PUNCHES</Text>
              <Text style={styles.lcdVal}>{String(totalStreaks).padStart(3, "0")}</Text>
            </View>
            <View style={styles.lcdDivider} />
            <View style={{ flex: 1 }}>
              <Text style={styles.lcdLabel}>ACTIVE GOALS</Text>
              <Text style={[styles.lcdVal, { color: HW_COLORS.lcdText }]}>
                {String(goals.length).padStart(2, "0")}
              </Text>
            </View>
          </HwLcd>
        </HwModule>

        {/* Daily Rituals */}
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="HABITS" label={`${habits.length} LOADED`} ledColor={HW_COLORS.olive} />
          <View style={styles.addRow}>
            <HwWell style={{ flex: 1, paddingVertical: 8, paddingHorizontal: 10 }}>
              <TextInput
                value={habitTitle}
                onChangeText={setHabitTitle}
                placeholder="New daily ritual..."
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
              />
            </HwWell>
            <HwKeycap variant="orange" label="+ Add" onPress={() => void addHabit()} />
          </View>

          <HwWell style={{ gap: 8 }}>
            {habits.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text style={styles.empty}>{"//"} NO RITUALS LOADED</Text>
              </HwTicket>
            ) : (
              habits.map((habit) => {
                const doneToday = habit.completedDates.includes(today);
                return (
                  <HwTicket key={habit.id} style={{ gap: 10 }}>
                    <View style={styles.habitHead}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.habitTitle}>{habit.title}</Text>
                        <Text style={styles.habitMeta}>{habit.streak}-DAY STREAK</Text>
                      </View>
                      <HwKeycap
                        label={doneToday ? "DONE" : "PUNCH"}
                        variant={doneToday ? "dark" : "light"}
                        onPress={() => void toggleDate(habit.id, today)}
                        style={[
                          { paddingHorizontal: 12, paddingVertical: 6 },
                          doneToday && { backgroundColor: habit.colorHex, borderColor: habit.colorHex },
                        ]}
                        textStyle={{ fontSize: 9.5 }}
                      />
                    </View>
                    <View style={styles.weekRow}>
                      {week.map((d) => {
                        const checked = habit.completedDates.includes(d.iso);
                        return (
                          <HwKeycap
                            key={d.iso}
                            label={d.label}
                            variant={checked ? "dark" : "light"}
                            onPress={() => void toggleDate(habit.id, d.iso)}
                            style={[
                              styles.dayKey,
                              checked && { backgroundColor: habit.colorHex, borderColor: habit.colorHex },
                            ]}
                            textStyle={{ fontSize: 10 }}
                          />
                        );
                      })}
                    </View>
                  </HwTicket>
                );
              })
            )}
          </HwWell>
        </HwModule>

        {/* Goals */}
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="GOALS" label={`${goals.length} CARTRIDGES`} ledColor={HW_COLORS.orange} />
          <View style={styles.addRow}>
            <HwWell style={{ flex: 1, paddingVertical: 8, paddingHorizontal: 10 }}>
              <TextInput
                value={goalTitle}
                onChangeText={setGoalTitle}
                placeholder="Set a milestone goal..."
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
              />
            </HwWell>
            <HwKeycap variant="dark" label="+ Goal" onPress={() => void addGoal()} />
          </View>

          <HwWell style={{ gap: 8 }}>
            {goals.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text style={styles.empty}>{"//"} NO GOALS INSERTED</Text>
              </HwTicket>
            ) : (
              goals.map((goal) => (
                <HwTicket key={goal.id} style={{ gap: 10 }}>
                  <View style={styles.habitHead}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.habitMeta, { color: HW_COLORS.orange }]}>{goal.category}</Text>
                      <Text style={styles.habitTitle}>{goal.title}</Text>
                    </View>
                    <Text style={styles.pct}>{goal.progressPct}%</Text>
                  </View>
                  <View style={styles.barRow}>
                    {Array.from({ length: 12 }).map((_, i) => (
                      <View
                        key={i}
                        style={[
                          styles.barSeg,
                          {
                            backgroundColor:
                              (i + 1) * (100 / 12) <= goal.progressPct ? goal.colorHex : "#E5E2D9",
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <View style={{ gap: 6 }}>
                    {goal.milestones.map((m) => (
                      <HwKeycap
                        key={m.id}
                        variant={m.completed ? "dark" : "light"}
                        onPress={async () => {
                          await client.toggleGoalMilestone(goal.id, m.id);
                          await refresh();
                        }}
                        style={{ alignItems: "flex-start", paddingVertical: 8 }}
                      >
                        <Text
                          style={[
                            styles.milestoneText,
                            m.completed && { color: "#FFFFFF", textDecorationLine: "line-through" },
                          ]}
                        >
                          {m.completed ? "■ " : "□ "}
                          {m.title}
                        </Text>
                      </HwKeycap>
                    ))}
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
  heading: { fontFamily: DISPLAY_FONT, fontSize: 28, fontWeight: "700", letterSpacing: -0.6, color: HW_COLORS.ink },
  lcdRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  lcdDivider: { width: 1, height: 38, backgroundColor: "rgba(44,224,160,0.22)" },
  lcdLabel: { fontFamily: MONO_FONT, fontSize: 8.5, letterSpacing: 1.5, color: HW_COLORS.lcdMuted },
  lcdVal: { fontFamily: MONO_FONT, fontSize: 28, fontWeight: "700", color: HW_COLORS.mint, marginTop: 2 },
  addRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: { fontSize: 14, fontWeight: "600", color: HW_COLORS.ink },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  habitHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  habitTitle: { fontSize: 15, fontWeight: "700", color: HW_COLORS.ink },
  habitMeta: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.muted, marginTop: 2 },
  weekRow: { flexDirection: "row", gap: 5 },
  dayKey: { flex: 1, paddingHorizontal: 0, paddingVertical: 7 },
  pct: { fontFamily: MONO_FONT, fontSize: 15, fontWeight: "700", color: HW_COLORS.ink },
  barRow: { flexDirection: "row", gap: 3 },
  barSeg: { flex: 1, height: 8, borderRadius: 2, borderWidth: 1, borderColor: "rgba(24,25,27,0.1)" },
  milestoneText: { fontSize: 12, fontWeight: "600", color: HW_COLORS.ink },
});
