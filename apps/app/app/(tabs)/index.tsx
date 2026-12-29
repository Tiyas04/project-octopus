import React, { useEffect, useState } from "react";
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
import { useAuth } from "@clerk/clerk-expo";
import { HW_COLORS } from "@dayspace/shared";
import {
  HwKeycap,
  HwLcd,
  HwLed,
  HwModule,
  HwTicket,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

export default function SpatialDeckScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { client, snapshot, loading, error, refresh, statusMessage, notify } = useAppData();

  const [quickTask, setQuickTask] = useState("");
  const [printing, setPrinting] = useState(false);
  const [clock, setClock] = useState({ time: "--:--", date: "STANDBY" });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      const date = now
        .toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
        .toUpperCase();
      setClock({ time, date });
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  const openTasks =
    snapshot?.tasks.filter((t) => t.status !== "COMPLETED" && t.status !== "CANCELLED") ?? [];
  const doneHabits =
    snapshot?.habits.filter((h) => h.completedDates.length > 0).length ?? 0;

  const printTicket = async () => {
    const title = quickTask.trim();
    if (!title || printing) return;
    setPrinting(true);
    try {
      await client.createTask({
        title,
        priority: "MEDIUM",
        status: "TODO",
        category: "Focus",
        dueDate: new Date().toISOString().slice(0, 10),
      });
      setQuickTask("");
      await refresh();
      notify("TICKET PRINTED TO TKT-03");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to print ticket");
    } finally {
      setPrinting(false);
    }
  };

  const completeTask = async (taskId: string) => {
    try {
      await client.updateTask(taskId, { status: "COMPLETED" });
      await refresh();
      notify("TICKET PUNCHED COMPLETE");
    } catch {
      notify("Could not update ticket");
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        {/* Master OLED Bezel */}
        <HwModule>
          <HwUnitHeader
            code="DSK-01"
            label="DAYSPACE MK-IV"
            ledColor={HW_COLORS.mint}
            right={
              <HwKeycap
                label="Lock"
                onPress={async () => {
                  await signOut();
                  router.replace("/(auth)/sign-in");
                }}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9.5 }}
              />
            }
          />
          <HwLcd style={styles.lcd}>
            <View style={styles.lcdTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.lcdKicker}>{clock.date} {"//"} ONLINE</Text>
                <Text style={styles.lcdName} numberOfLines={1}>
                  {snapshot?.profile.displayName || "Operator"}
                  <Text style={{ color: HW_COLORS.orange }}>.</Text>
                </Text>
              </View>
              <Text style={styles.lcdClock}>{clock.time}</Text>
            </View>

            <View style={styles.meterRow}>
              {[
                { code: "TKT", value: openTasks.length, route: "/(tabs)/tasks" as const },
                { code: "CAL", value: snapshot?.events.length ?? 0, route: "/(tabs)/planner" as const },
                { code: "LOG", value: doneHabits, route: "/(tabs)/growth" as const },
                { code: "FOL", value: snapshot?.journal.length ?? 0, route: "/(tabs)/journal" as const },
              ].map((m) => (
                <HwKeycap
                  key={m.code}
                  variant="dark"
                  onPress={() => router.push(m.route)}
                  style={styles.meterCell}
                >
                  <Text style={styles.meterCode}>{m.code}</Text>
                  <Text style={styles.meterVal}>{String(m.value).padStart(2, "0")}</Text>
                </HwKeycap>
              ))}
            </View>
          </HwLcd>
        </HwModule>

        {(statusMessage || error) && (
          <View style={[styles.toastBar, error && { borderColor: HW_COLORS.orange }]}>
            <HwLed color={error ? HW_COLORS.orange : HW_COLORS.mint} size={6} />
            <Text style={styles.toastText}>{error ?? statusMessage}</Text>
          </View>
        )}

        {/* PRN-00 Thermal Quick Ticket Printer */}
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="PRN-00" label="QUICK TICKET" ledColor={HW_COLORS.orange} />
          <HwWell style={{ gap: 10 }}>
            <HwTicket>
              <Text style={styles.ticketTag}>NEW TASK SLIP {"//"} TODAY</Text>
              <TextInput
                value={quickTask}
                onChangeText={setQuickTask}
                placeholder="Type an action to punch..."
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.ticketInput}
                returnKeyType="done"
                onSubmitEditing={() => void printTicket()}
              />
            </HwTicket>
            <HwKeycap
              variant="orange"
              label={printing ? "PRINTING..." : "+ PRINT TICKET"}
              disabled={printing || !quickTask.trim()}
              onPress={() => void printTicket()}
            />
          </HwWell>
        </HwModule>

        {/* TKT-03 Active Queue Preview */}
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="TKT-03"
            label={`OPEN QUEUE (${openTasks.length})`}
            ledColor="#1F5E5B"
            right={
              <HwKeycap
                label="Open"
                onPress={() => router.push("/(tabs)/tasks")}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9.5 }}
              />
            }
          />
          <HwWell style={{ gap: 8 }}>
            {openTasks.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 18 }}>
                <Text style={styles.emptyText}>{"//"} TRAY EMPTY</Text>
              </HwTicket>
            ) : (
              openTasks.slice(0, 4).map((task) => (
                <HwTicket key={task.id} style={styles.taskRow}>
                  <HwKeycap
                    onPress={() => void completeTask(task.id)}
                    style={styles.checkKey}
                    label=""
                  >
                    <View style={styles.checkDot} />
                  </HwKeycap>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.taskTitle} numberOfLines={1}>
                      {task.title}
                    </Text>
                    <Text style={styles.taskMeta}>{task.priority}</Text>
                  </View>
                </HwTicket>
              ))
            )}
          </HwWell>
        </HwModule>

        {/* Quick Cartridge Launchers */}
        <View style={styles.grid}>
          {[
            { code: "CAL-02", title: "Planner", sub: `${snapshot?.events.length ?? 0} blocks`, led: HW_COLORS.cobalt, route: "/(tabs)/planner" as const },
            { code: "LOG-04", title: "Growth", sub: `${doneHabits}/${snapshot?.habits.length ?? 0} habits`, led: HW_COLORS.olive, route: "/(tabs)/growth" as const },
            { code: "FOL-05", title: "Journal", sub: `${snapshot?.journal.length ?? 0} pages`, led: HW_COLORS.terracotta, route: "/(tabs)/journal" as const },
            { code: "TKT-03", title: "All Tasks", sub: `${openTasks.length} open`, led: "#1F5E5B", route: "/(tabs)/tasks" as const },
          ].map((unit) => (
            <HwKeycap
              key={unit.code}
              onPress={() => router.push(unit.route)}
              style={styles.cartridge}
            >
              <View style={styles.cartTop}>
                <HwLed color={unit.led} size={7} />
                <Text style={styles.cartCode}>{unit.code}</Text>
              </View>
              <Text style={styles.cartTitle}>{unit.title}</Text>
              <Text style={styles.cartSub}>{unit.sub}</Text>
            </HwKeycap>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HW_COLORS.putty },
  scroll: { padding: 14, gap: 14 },
  lcd: { gap: 14 },
  lcdTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", gap: 10 },
  lcdKicker: { fontFamily: MONO_FONT, fontSize: 9.5, letterSpacing: 1.6, color: HW_COLORS.mint },
  lcdName: { fontSize: 28, fontWeight: "800", letterSpacing: -0.6, color: HW_COLORS.lcdText, marginTop: 2 },
  lcdClock: { fontFamily: MONO_FONT, fontSize: 26, fontWeight: "700", color: HW_COLORS.mint },
  meterRow: { flexDirection: "row", gap: 6 },
  meterCell: { flex: 1, paddingVertical: 8, paddingHorizontal: 4, gap: 2, backgroundColor: "rgba(44,224,160,0.08)", borderColor: "rgba(44,224,160,0.28)", borderBottomColor: "rgba(0,0,0,0.5)" },
  meterCode: { fontFamily: MONO_FONT, fontSize: 8.5, letterSpacing: 1.3, color: HW_COLORS.lcdMuted },
  meterVal: { fontFamily: MONO_FONT, fontSize: 16, fontWeight: "700", color: HW_COLORS.lcdText },
  toastBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: HW_COLORS.graphitePanel,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: HW_COLORS.mint,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  toastText: { fontFamily: MONO_FONT, fontSize: 10, color: HW_COLORS.silk, flex: 1 },
  ticketTag: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    letterSpacing: 1.4,
    color: HW_COLORS.muted,
    marginBottom: 6,
  },
  ticketInput: { fontSize: 15, fontWeight: "600", color: HW_COLORS.ink, paddingVertical: 2 },
  emptyText: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  taskRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10 },
  checkKey: { width: 28, height: 28, paddingHorizontal: 0, paddingVertical: 0 },
  checkDot: { width: 8, height: 8, borderRadius: 2, borderWidth: 1.5, borderColor: HW_COLORS.ink },
  taskTitle: { fontSize: 14, fontWeight: "700", color: HW_COLORS.ink },
  taskMeta: { fontFamily: MONO_FONT, fontSize: 9, letterSpacing: 1.1, color: HW_COLORS.muted, marginTop: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  cartridge: { width: "48.3%", alignItems: "flex-start", gap: 4, padding: 14 },
  cartTop: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  cartCode: { fontFamily: MONO_FONT, fontSize: 9.5, fontWeight: "700", letterSpacing: 1.4, color: HW_COLORS.muted },
  cartTitle: { fontSize: 17, fontWeight: "800", color: HW_COLORS.ink },
  cartSub: { fontFamily: MONO_FONT, fontSize: 10, color: HW_COLORS.muted },
});
