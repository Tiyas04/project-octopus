import React, { useEffect, useState } from "react";
import {
  Pressable,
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
  DISPLAY_FONT,
  HwKeycap,
  HwLcd,
  HwLed,
  HwModule,
  HwSpeaker,
  HwTicket,
  HwTopBar,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
  SERIF_FONT,
  useIsWide,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

const QUOTES = [
  { text: "How we spend our days is how we spend our lives.", author: "ANNIE DILLARD" },
  { text: "Attention is the rarest form of generosity.", author: "SIMONE WEIL" },
  { text: "Less, but better.", author: "DIETER RAMS" },
  { text: "Give every mode of your day its own instrument.", author: "DAYSPACE" },
];

export default function SpatialDeckScreen() {
  const router = useRouter();
  const wide = useIsWide();
  const { signOut } = useAuth();
  const { client, snapshot, loading, error, refresh, statusMessage, notify } = useAppData();

  const [quickTask, setQuickTask] = useState("");
  const [printing, setPrinting] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [clock, setClock] = useState({ time: "--:--", date: "STANDBY", greeting: "WELCOME" });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const h = now.getHours();
      const greeting = h < 12 ? "GOOD MORNING" : h < 17 ? "GOOD AFTERNOON" : "GOOD EVENING";
      const time = `${String(h).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const date = now
        .toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          year: "numeric",
        })
        .toUpperCase();
      setClock({ time, date, greeting });
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  const openTasks =
    snapshot?.tasks.filter((t) => t.status !== "COMPLETED" && t.status !== "CANCELLED") ?? [];
  const doneHabits = snapshot?.habits.filter((h) => h.completedDates.length > 0).length ?? 0;
  const activeBook = snapshot?.books.find((b) => b.status === "CURRENTLY_READING");
  const watchingNow =
    snapshot?.watchlist.find((w) => w.status === "WATCHING") ?? snapshot?.watchlist[0];
  const latestJournal = snapshot?.journal[0];
  const nextEvent = snapshot?.events[0];
  const quote = QUOTES[quoteIdx % QUOTES.length];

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
    await client.updateTask(taskId, { status: "COMPLETED" });
    await refresh();
    notify("TICKET PUNCHED COMPLETE");
  };

  return (
    <SafeAreaView style={styles.root}>
      <HwTopBar
        code="DSK-01"
        label="Spatial Deck"
        ledColor={HW_COLORS.orange}
        isHome
        right={
          <>
            <HwKeycap
              label="Rack"
              onPress={() => router.push("/(tabs)/more")}
              style={{ paddingHorizontal: 10, paddingVertical: 6 }}
              textStyle={{ fontSize: 9.5 }}
            />
            <HwKeycap
              label="SYS"
              onPress={() => router.push("/settings")}
              style={{ paddingHorizontal: 9, paddingVertical: 6 }}
              textStyle={{ fontSize: 9.5 }}
            />
            <HwKeycap
              label="Lock"
              onPress={async () => {
                await signOut();
                router.replace("/(auth)/sign-in");
              }}
              style={{ paddingHorizontal: 10, paddingVertical: 6 }}
              textStyle={{ fontSize: 9.5 }}
            />
          </>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        {(statusMessage || error) && (
          <View style={[styles.toastBar, error && { borderColor: HW_COLORS.orange }]}>
            <HwLed color={error ? HW_COLORS.orange : HW_COLORS.mint} size={6} />
            <Text style={styles.toastText}>{error ?? statusMessage}</Text>
          </View>
        )}

        {/* ROW 1: MASTER OLED BEZEL + QUICK TICKET PRINTER */}
        <View style={[styles.rowGrid, wide && styles.rowHorizontal]}>
          <HwModule style={[wide && { flex: 2 }]}>
            <HwUnitHeader
              code="DAYSPACE"
              label="MK-IV PERSONAL OS"
              ledColor={HW_COLORS.mint}
              right={<Text style={styles.onlineTxt}>ONLINE</Text>}
            />
            <HwLcd style={styles.lcd}>
              <View style={[styles.lcdTop, wide && { alignItems: "flex-end" }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.lcdKicker}>
                    {clock.greeting} {"//"} {clock.date}
                  </Text>
                  <Text style={[styles.lcdName, wide && { fontSize: 44 }]} numberOfLines={1}>
                    {snapshot?.profile.displayName || "Operator"}
                    <Text style={{ color: HW_COLORS.orange }}>.</Text>
                  </Text>
                  <Text style={styles.lcdMeta}>
                    TZ: {snapshot?.profile.timezone || "UTC"} · 14 MODULES LOADED
                  </Text>
                </View>

                <View style={wide ? { alignItems: "flex-end", gap: 12 } : { gap: 10 }}>
                  <Text style={[styles.lcdClock, wide && { fontSize: 42 }]}>{clock.time}</Text>
                  <View style={styles.meterRow}>
                    {[
                      { code: "TKT", val: openTasks.length, href: "/(tabs)/tasks" as const },
                      { code: "CAL", val: snapshot?.events.length ?? 0, href: "/(tabs)/planner" as const },
                      { code: "LOG", val: doneHabits, href: "/(tabs)/growth" as const },
                      { code: "FOL", val: snapshot?.journal.length ?? 0, href: "/(tabs)/journal" as const },
                    ].map((m) => (
                      <Pressable
                        key={m.code}
                        onPress={() => router.push(m.href)}
                        style={styles.meterBox}
                      >
                        <Text style={styles.meterCode}>{m.code}</Text>
                        <Text style={styles.meterVal}>{String(m.val).padStart(2, "0")}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            </HwLcd>
          </HwModule>

          <HwModule style={[wide && { flex: 1 }, { gap: 8 }]}>
            <HwUnitHeader code="PRN-00" label="QUICK TICKET" ledColor={HW_COLORS.orange} />
            <HwWell style={{ flex: 1, justifyContent: "space-between", gap: 10 }}>
              <HwTicket>
                <View style={styles.ticketHead}>
                  <Text style={styles.ticketTag}>NEW TASK SLIP</Text>
                  <Text style={styles.ticketTag}>TODAY</Text>
                </View>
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
        </View>

        {/* ROW 2: TASKS TRAY + AUDIO DECK + AI TERMINAL */}
        <View style={[styles.rowGrid, wide && styles.rowHorizontal]}>
          <HwModule style={[wide && { flex: 1.35 }, { gap: 8 }]}>
            <HwUnitHeader
              code="TKT-03"
              label="TASKS & TICKETS"
              ledColor="#1F5E5B"
              right={
                <HwKeycap
                  label="Open ↗"
                  onPress={() => router.push("/(tabs)/tasks")}
                  style={{ paddingHorizontal: 9, paddingVertical: 4 }}
                  textStyle={{ fontSize: 9 }}
                />
              }
            />
            <HwWell style={{ gap: 7, flex: 1, minHeight: 140 }}>
              {openTasks.length === 0 ? (
                <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                  <Text style={styles.empty}>{"//"} TRAY EMPTY</Text>
                  <Text style={styles.emptySub}>Print a ticket above to queue work.</Text>
                </HwTicket>
              ) : (
                openTasks.slice(0, 3).map((task) => (
                  <HwTicket key={task.id} style={styles.taskRow}>
                    <Pressable onPress={() => void completeTask(task.id)} style={styles.checkBox} />
                    <Text style={styles.taskTitle} numberOfLines={1}>
                      {task.title}
                    </Text>
                    <Text style={styles.priBadge}>{task.priority}</Text>
                  </HwTicket>
                ))
              )}
            </HwWell>
          </HwModule>

          <Pressable onPress={() => router.push("/music")} style={[wide && { flex: 1.15 }]}>
            <HwModule dark style={{ flex: 1, justifyContent: "space-between", gap: 10 }}>
              <HwUnitHeader code="TAP-08" label="AUDIO DECK" ledColor="#FF7B29" dark />
              <HwWell dark style={styles.audioWell}>
                <View style={styles.disc}>
                  <View style={styles.discHub} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.audioKicker}>JAMENDO MP3 // SPOTIFY</Text>
                  <Text style={styles.darkCardTitle}>Music Room</Text>
                  <Text style={styles.darkCardSub}>LIVE STREAM &amp; EMBEDS</Text>
                </View>
              </HwWell>
              <View style={styles.audioFoot}>
                <HwSpeaker dark style={{ flex: 1, height: 22 }} />
                <View style={styles.ejectPill}>
                  <Text style={styles.ejectTxt}>EJECT ↗</Text>
                </View>
              </View>
            </HwModule>
          </Pressable>

          <Pressable onPress={() => router.push("/ai")} style={[wide && { flex: 0.9 }]}>
            <HwModule dark style={{ flex: 1, justifyContent: "space-between", gap: 10 }}>
              <HwUnitHeader code="CMD-14" label="AI" ledColor={HW_COLORS.mint} dark />
              <HwLcd style={{ flex: 1, justifyContent: "center", gap: 4 }}>
                <Text style={styles.lcdKicker}>&gt;_ AI TERMINAL</Text>
                <Text style={styles.darkCardTitle}>Assistant</Text>
                <Text style={styles.lcdMeta}>GROQ / GEMINI · SAFE GATE</Text>
              </HwLcd>
              <Text style={styles.launchTxt}>LAUNCH CONSOLE ↗</Text>
            </HwModule>
          </Pressable>
        </View>

        {/* ROW 3: PLANNER + JOURNAL + MEMORIES */}
        <View style={[styles.rowGrid, wide && styles.rowHorizontal]}>
          <Pressable onPress={() => router.push("/(tabs)/planner")} style={[wide && { flex: 1 }]}>
            <HwModule style={{ flex: 1, gap: 8 }}>
              <HwUnitHeader code="CAL-02" label="PLANNER" ledColor={HW_COLORS.cobalt} />
              <HwWell grid style={{ minHeight: 96, justifyContent: "space-between" }}>
                <Text style={[styles.cardKicker, { color: HW_COLORS.cobalt }]}>
                  {snapshot?.events.length ?? 0} SCHEDULED BLOCKS
                </Text>
                <Text style={styles.lightCardTitle} numberOfLines={1}>
                  {nextEvent?.title ?? "Open Drafting Grid"}
                </Text>
                <Text style={styles.cardSub}>
                  {nextEvent ? `${nextEvent.calendarDate} · ${nextEvent.category}` : "Time blocks & agenda"}
                </Text>
              </HwWell>
            </HwModule>
          </Pressable>

          <Pressable onPress={() => router.push("/(tabs)/journal")} style={[wide && { flex: 1 }]}>
            <HwModule style={{ flex: 1, gap: 8 }}>
              <HwUnitHeader code="FOL-05" label="JOURNAL" ledColor={HW_COLORS.terracotta} />
              <HwWell paper style={{ minHeight: 96, justifyContent: "space-between" }}>
                <Text style={[styles.cardKicker, { color: HW_COLORS.terracotta }]}>
                  PRIVATE FOLIO · {snapshot?.journal.length ?? 0} PAGES
                </Text>
                <Text style={styles.serifCardTitle} numberOfLines={1}>
                  {latestJournal?.title ?? "Begin writing quietly"}
                </Text>
                <Text style={styles.cardSub} numberOfLines={1}>
                  {latestJournal?.excerpt ?? "Private typewriter desk."}
                </Text>
              </HwWell>
            </HwModule>
          </Pressable>

          <Pressable onPress={() => router.push("/memories")} style={[wide && { flex: 1 }]}>
            <HwModule dark style={{ flex: 1, gap: 8 }}>
              <HwUnitHeader code="FLM-06" label="MEMORIES" ledColor={HW_COLORS.amber} dark />
              <HwWell dark style={{ minHeight: 96, justifyContent: "space-between" }}>
                <View style={styles.sprocketStrip}>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <View key={i} style={styles.sprocket} />
                  ))}
                </View>
                <Text style={styles.darkCardTitle}>Memory Vault</Text>
                <Text style={styles.darkCardSub}>{snapshot?.photos.length ?? 0} FRAMES LOGGED</Text>
              </HwWell>
            </HwModule>
          </Pressable>
        </View>

        {/* ROW 4: CINEMA + GROWTH + READING */}
        <View style={[styles.rowGrid, wide && styles.rowHorizontal]}>
          <Pressable onPress={() => router.push("/cinema")} style={[wide && { flex: 1 }]}>
            <HwModule dark style={{ flex: 1, gap: 8 }}>
              <HwUnitHeader code="CRT-07" label="CINEMA" ledColor={HW_COLORS.ruby} dark />
              <HwWell dark style={{ minHeight: 82, justifyContent: "space-between" }}>
                <Text style={[styles.cardKicker, { color: HW_COLORS.ruby }]}>TMDB QUEUE</Text>
                <Text style={styles.darkCardTitle} numberOfLines={1}>
                  {watchingNow?.title ?? "Screening Room"}
                </Text>
                <Text style={styles.darkCardSub}>
                  {snapshot?.watchlist.length ?? 0} TITLES SAVED
                </Text>
              </HwWell>
            </HwModule>
          </Pressable>

          <Pressable onPress={() => router.push("/(tabs)/growth")} style={[wide && { flex: 1 }]}>
            <HwModule style={{ flex: 1, gap: 8 }}>
              <HwUnitHeader code="LOG-04" label="GROWTH" ledColor={HW_COLORS.olive} />
              <HwWell style={{ minHeight: 82, justifyContent: "space-between", gap: 8 }}>
                <Text style={styles.lightCardTitle}>Daily Punch Card</Text>
                <View style={styles.barRow}>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.barSeg,
                        {
                          backgroundColor:
                            i < Math.min(12, doneHabits * 2) ? HW_COLORS.olive : "#EFECE4",
                        },
                      ]}
                    />
                  ))}
                </View>
                <Text style={styles.cardSub}>
                  {doneHabits}/{snapshot?.habits.length ?? 0} habits active
                </Text>
              </HwWell>
            </HwModule>
          </Pressable>

          <Pressable onPress={() => router.push("/reading")} style={[wide && { flex: 1 }]}>
            <HwModule style={{ flex: 1, gap: 8 }}>
              <HwUnitHeader code="LIB-09" label="READING" ledColor="#7C5332" />
              <HwTicket style={{ minHeight: 82, justifyContent: "space-between" }}>
                <Text style={[styles.cardKicker, { color: "#7C5332" }]}>
                  LIBRARY · {snapshot?.books.length ?? 0} VOLUMES
                </Text>
                <Text style={styles.serifCardTitle} numberOfLines={1}>
                  {activeBook?.title ?? "Search Open Library"}
                </Text>
                <Text style={styles.cardSub}>
                  {activeBook
                    ? `PG ${activeBook.currentPage}/${activeBook.pageCount}`
                    : "Books & marginalia"}
                </Text>
              </HwTicket>
            </HwModule>
          </Pressable>
        </View>

        {/* ROW 5: 4 POCKET CARTRIDGES */}
        <View style={[styles.rowGrid, wide && styles.rowHorizontal]}>
          {[
            { code: "RDO-10", title: "Chill Zone", meta: `${snapshot?.chillActivities.length ?? 0} RESETS`, color: "#2C8A78", href: "/chill" as const, mode: "speaker" as const },
            { code: "GPS-11", title: "Travel Atlas", meta: `${snapshot?.trips.length ?? 0} ROUTES`, color: "#2D6485", href: "/travel" as const, mode: "grid" as const },
            { code: "LAB-12", title: "Learning Lab", meta: `${snapshot?.learningGoals.length ?? 0} DOSSIERS`, color: "#49509A", href: "/learning" as const, mode: "speaker" as const },
            { code: "KTC-13", title: "Food & Recipes", meta: `${snapshot?.recipes.length ?? 0} PLATES`, color: "#D95124", href: "/food" as const, mode: "paper" as const },
          ].map((u) => (
            <Pressable key={u.code} onPress={() => router.push(u.href)} style={[wide && { flex: 1 }]}>
              <HwModule style={{ gap: 8 }}>
                <HwUnitHeader code={u.code} label="UNIT" ledColor={u.color} />
                <Text style={styles.lightCardTitle}>{u.title}</Text>
                <Text style={styles.cardSub}>{u.meta}</Text>
                {u.mode === "speaker" ? (
                  <HwSpeaker style={{ height: 18, marginTop: 2 }} />
                ) : (
                  <HwWell
                    grid={u.mode === "grid"}
                    paper={u.mode === "paper"}
                    style={{ height: 18, padding: 0 }}
                  >
                    <View />
                  </HwWell>
                )}
              </HwModule>
            </Pressable>
          ))}
        </View>

        {/* QUOTE / CHRONICLE FOOTER STRIP */}
        <HwModule style={styles.footerBar}>
          <View style={styles.footerLeft}>
            <HwLed color={HW_COLORS.orange} size={7} />
            <Text style={styles.quoteTxt} numberOfLines={2}>
              &ldquo;{quote.text}&rdquo; — <Text style={{ color: HW_COLORS.subtle }}>{quote.author}</Text>
            </Text>
          </View>
          <HwKeycap
            label="Next"
            onPress={() => setQuoteIdx((i) => i + 1)}
            style={{ paddingHorizontal: 10, paddingVertical: 6 }}
            textStyle={{ fontSize: 9.5 }}
          />
        </HwModule>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "transparent" },
  scroll: {
    padding: 12,
    gap: 12,
    maxWidth: 1440,
    width: "100%",
    alignSelf: "center",
    paddingBottom: 24,
  },
  rowGrid: { gap: 12 },
  rowHorizontal: { flexDirection: "row", alignItems: "stretch" },
  onlineTxt: { fontFamily: MONO_FONT, fontSize: 9, letterSpacing: 1.4, color: HW_COLORS.muted },
  lcd: { gap: 12, padding: 18 },
  lcdTop: { gap: 14 },
  lcdKicker: { fontFamily: MONO_FONT, fontSize: 9.5, letterSpacing: 1.8, color: HW_COLORS.mint },
  lcdName: {
    fontFamily: DISPLAY_FONT,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -1,
    color: HW_COLORS.lcdText,
    marginTop: 2,
  },
  lcdMeta: { fontFamily: MONO_FONT, fontSize: 9.5, color: HW_COLORS.lcdMuted, marginTop: 4 },
  lcdClock: { fontFamily: MONO_FONT, fontSize: 30, fontWeight: "600", color: HW_COLORS.mint },
  meterRow: { flexDirection: "row", gap: 6 },
  meterBox: {
    minWidth: 56,
    borderWidth: 1,
    borderColor: "rgba(44,224,160,0.28)",
    backgroundColor: "rgba(44,224,160,0.08)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  meterCode: { fontFamily: MONO_FONT, fontSize: 8, letterSpacing: 1.4, color: HW_COLORS.lcdMuted },
  meterVal: { fontFamily: MONO_FONT, fontSize: 15, fontWeight: "700", color: HW_COLORS.lcdText },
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
  ticketHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderBottomColor: "rgba(24,25,27,0.22)",
    paddingBottom: 6,
    marginBottom: 8,
  },
  ticketTag: { fontFamily: MONO_FONT, fontSize: 9, letterSpacing: 1.3, color: HW_COLORS.muted },
  ticketInput: { fontSize: 14, fontWeight: "600", color: HW_COLORS.ink, paddingVertical: 2 },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.muted },
  emptySub: { fontSize: 11.5, color: HW_COLORS.subtle, marginTop: 3 },
  taskRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10 },
  checkBox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: "rgba(24,25,27,0.4)",
    backgroundColor: "#EFECE4",
  },
  taskTitle: { flex: 1, fontSize: 13, fontWeight: "700", color: HW_COLORS.ink },
  priBadge: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: HW_COLORS.muted,
    backgroundColor: "#EAE6DC",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  audioWell: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14 },
  disc: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: "#FF7B29",
    backgroundColor: "#191B1F",
    alignItems: "center",
    justifyContent: "center",
  },
  discHub: { width: 10, height: 10, borderRadius: 5, backgroundColor: HW_COLORS.silk },
  audioKicker: { fontFamily: MONO_FONT, fontSize: 8.5, letterSpacing: 1.5, color: "#FF7B29" },
  audioFoot: { flexDirection: "row", alignItems: "center", gap: 10 },
  ejectPill: {
    backgroundColor: HW_COLORS.orange,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ejectTxt: { fontFamily: MONO_FONT, fontSize: 9, fontWeight: "700", color: "#FFFFFF" },
  launchTxt: { fontFamily: MONO_FONT, fontSize: 9.5, color: HW_COLORS.silkMuted, letterSpacing: 1.2 },
  cardKicker: { fontFamily: MONO_FONT, fontSize: 9, fontWeight: "700", letterSpacing: 1.4 },
  lightCardTitle: { fontFamily: DISPLAY_FONT, fontSize: 18, fontWeight: "700", color: HW_COLORS.ink },
  darkCardTitle: { fontFamily: DISPLAY_FONT, fontSize: 18, fontWeight: "700", color: HW_COLORS.silk },
  serifCardTitle: { fontFamily: SERIF_FONT, fontSize: 17, color: HW_COLORS.ink },
  cardSub: { fontFamily: MONO_FONT, fontSize: 9.5, color: HW_COLORS.muted },
  darkCardSub: { fontFamily: MONO_FONT, fontSize: 9.5, color: HW_COLORS.silkMuted },
  sprocketStrip: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  sprocket: { width: 10, height: 4, borderRadius: 1, backgroundColor: "rgba(255,255,255,0.14)" },
  barRow: { flexDirection: "row", gap: 3 },
  barSeg: { flex: 1, height: 10, borderRadius: 2, borderWidth: 1, borderColor: "rgba(24,25,27,0.14)" },
  footerBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  footerLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  quoteTxt: { fontFamily: MONO_FONT, fontSize: 10.5, color: "#3C3B36", flex: 1 },
});
