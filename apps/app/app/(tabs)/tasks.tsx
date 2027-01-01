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
import { HW_COLORS, type Priority, type TaskStatus } from "@dayspace/shared";
import {
  DISPLAY_FONT,
  HwKeycap,
  HwLed,
  HwModule,
  HwTicket,
  HwTopBar,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

const FILTERS: { id: "OPEN" | TaskStatus; label: string }[] = [
  { id: "OPEN", label: "OPEN" },
  { id: "TODO", label: "TO DO" },
  { id: "IN_PROGRESS", label: "ACTIVE" },
  { id: "COMPLETED", label: "DONE" },
];

const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const PRI_COLOR: Record<Priority, string> = {
  LOW: "#8E8A80",
  MEDIUM: HW_COLORS.cobalt,
  HIGH: HW_COLORS.orange,
  URGENT: HW_COLORS.ruby,
};

export default function TasksScreen() {
  const { client, snapshot, loading, refresh, notify } = useAppData();
  const [filter, setFilter] = useState<"OPEN" | TaskStatus>("OPEN");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [saving, setSaving] = useState(false);

  const tasks = (snapshot?.tasks ?? []).filter((t) =>
    filter === "OPEN" ? t.status !== "COMPLETED" && t.status !== "CANCELLED" : t.status === filter
  );

  const addTask = async () => {
    const clean = title.trim();
    if (!clean || saving) return;
    setSaving(true);
    try {
      await client.createTask({
        title: clean,
        priority,
        status: filter === "IN_PROGRESS" ? "IN_PROGRESS" : "TODO",
        category: "Focus",
        dueDate: new Date().toISOString().slice(0, 10),
      });
      setTitle("");
      await refresh();
      notify("TICKET PRINTED");
    } finally {
      setSaving(false);
    }
  };

  const toggleDone = async (taskId: string, done: boolean) => {
    await client.updateTask(taskId, { status: done ? "TODO" : "COMPLETED" });
    await refresh();
  };

  const removeTask = async (taskId: string) => {
    await client.deleteTask(taskId);
    await refresh();
    notify("TICKET DISCARDED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <HwTopBar code="TKT-03" label="Tasks & Projects" ledColor="#1F5E5B" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="TKT-03"
            label={`TASK PRINTER (${snapshot?.tasks.length ?? 0})`}
            ledColor="#1F5E5B"
          />
          <Text style={styles.heading}>Tasks &amp; Tickets</Text>

          <HwWell style={{ gap: 8 }}>
            <HwTicket style={{ paddingVertical: 8 }}>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Punch a new task ticket..."
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={() => void addTask()}
              />
            </HwTicket>

            <View style={styles.row}>
              {PRIORITIES.map((p) => (
                <HwKeycap
                  key={p}
                  label={p === "MEDIUM" ? "MED" : p}
                  variant={priority === p ? "dark" : "light"}
                  onPress={() => setPriority(p)}
                  style={{ flex: 1, paddingVertical: 7, paddingHorizontal: 4 }}
                  textStyle={{ fontSize: 9.5 }}
                />
              ))}
            </View>

            <HwKeycap
              variant="orange"
              label={saving ? "PRINTING..." : "+ PRINT TICKET"}
              disabled={saving || !title.trim()}
              onPress={() => void addTask()}
            />
          </HwWell>
        </HwModule>

        {/* Filter Strip */}
        <HwWell style={styles.filterStrip}>
          {FILTERS.map((f) => (
            <HwKeycap
              key={f.id}
              label={f.label}
              variant={filter === f.id ? "dark" : "light"}
              onPress={() => setFilter(f.id)}
              style={{ flex: 1, paddingVertical: 7, paddingHorizontal: 4 }}
              textStyle={{ fontSize: 9.5 }}
            />
          ))}
        </HwWell>

        {/* Tickets Tray */}
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="TRAY" label={`${filter} (${tasks.length})`} ledColor={HW_COLORS.cobalt} />
          <HwWell style={{ gap: 8 }}>
            {tasks.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 24 }}>
                <Text style={styles.empty}>{"//"} NO TICKETS IN {filter}</Text>
              </HwTicket>
            ) : (
              tasks.map((task) => {
                const done = task.status === "COMPLETED";
                return (
                  <HwTicket key={task.id} style={styles.ticketCard}>
                    <View style={styles.ticketTop}>
                      <HwLed color={PRI_COLOR[task.priority]} size={7} />
                      <Text style={styles.ticketPri}>{task.priority}</Text>
                      <Text style={styles.ticketDate}>{task.dueDate || "UNSCHEDULED"}</Text>
                    </View>
                    <Text style={[styles.ticketTitle, done && styles.ticketDone]}>
                      {task.title}
                    </Text>
                    <View style={styles.ticketActions}>
                      <HwKeycap
                        label={done ? "Reopen" : "Complete"}
                        variant={done ? "light" : "dark"}
                        onPress={() => void toggleDone(task.id, done)}
                        style={{ flex: 1, paddingVertical: 7 }}
                        textStyle={{ fontSize: 9.5 }}
                      />
                      <HwKeycap
                        label="Del"
                        onPress={() => void removeTask(task.id)}
                        style={{ paddingVertical: 7, paddingHorizontal: 14 }}
                        textStyle={{ fontSize: 9.5, color: HW_COLORS.orange }}
                      />
                    </View>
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
  heading: { fontFamily: DISPLAY_FONT, fontSize: 28, fontWeight: "700", letterSpacing: -0.6, color: HW_COLORS.ink },
  input: { fontSize: 15, fontWeight: "600", color: HW_COLORS.ink },
  row: { flexDirection: "row", gap: 6 },
  filterStrip: { flexDirection: "row", gap: 6, padding: 6 },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  ticketCard: { gap: 10 },
  ticketTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  ticketPri: { fontFamily: MONO_FONT, fontSize: 9, fontWeight: "700", color: HW_COLORS.muted, flex: 1 },
  ticketDate: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.subtle },
  ticketTitle: { fontSize: 15, fontWeight: "700", color: HW_COLORS.ink },
  ticketDone: { textDecorationLine: "line-through", color: HW_COLORS.subtle },
  ticketActions: { flexDirection: "row", gap: 8 },
});
