import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { HW_COLORS, type PrivacyPermissionDTO } from "@dayspace/shared";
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

const SWITCHES: { key: keyof PrivacyPermissionDTO; label: string }[] = [
  { key: "allowAITasksRead", label: "AI reads Tasks & Events" },
  { key: "allowAIMediaRead", label: "AI reads Watchlist & Books" },
  { key: "allowAIJournalRead", label: "AI reads Private Journal" },
  { key: "allowAIPhotosRead", label: "AI reads Memory metadata" },
  { key: "allowAINotesRead", label: "AI reads Personal Notes" },
  { key: "allowPublicProfile", label: "Enable Public Profile" },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { client, snapshot, providers, refresh, notify } = useAppData();

  const toggle = async (key: keyof PrivacyPermissionDTO) => {
    if (!snapshot) return;
    await client.updatePrivacy({ [key]: !snapshot.privacy[key] });
    await refresh();
    notify("SWITCH UPDATED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="SYS-00"
            label="CONTROL MATRIX"
            ledColor={HW_COLORS.orange}
            right={
              <HwKeycap
                label="Back"
                onPress={() => router.back()}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9 }}
              />
            }
          />
          <Text style={styles.heading}>Settings &amp; Privacy</Text>
          <HwLcd style={{ gap: 4 }}>
            <Text style={styles.lcdLabel}>OPERATOR</Text>
            <Text style={styles.lcdName}>{snapshot?.profile.displayName || "—"}</Text>
            <Text style={styles.lcdMeta}>TZ: {snapshot?.profile.timezone || "UTC"}</Text>
          </HwLcd>
        </HwModule>

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="PRIV" label="AI PERMISSION SWITCHES" ledColor={HW_COLORS.mint} />
          <HwWell style={{ gap: 6 }}>
            {SWITCHES.map((s) => {
              const val = Boolean(snapshot?.privacy[s.key]);
              return (
                <HwTicket key={s.key} style={styles.row}>
                  <Text style={styles.label}>{s.label}</Text>
                  <Switch
                    value={val}
                    onValueChange={() => void toggle(s.key)}
                    trackColor={{ false: "#D5D2CA", true: HW_COLORS.ink }}
                    thumbColor={val ? HW_COLORS.mint : "#FFFFFF"}
                  />
                </HwTicket>
              );
            })}
          </HwWell>
        </HwModule>

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="ENV"
            label={`PROVIDERS (${providers.filter((p) => p.mode === "live").length}/${providers.length} LIVE)`}
            ledColor={HW_COLORS.orange}
          />
          <HwWell style={{ gap: 6 }}>
            {providers.map((p) => (
              <HwTicket key={p.id} style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>{p.label}</Text>
                  <Text style={styles.sub}>{p.module}</Text>
                </View>
                <View style={styles.statusPill}>
                  <HwLed color={p.mode === "live" ? HW_COLORS.mint : HW_COLORS.orange} size={6} />
                  <Text
                    style={[
                      styles.statusTxt,
                      { color: p.mode === "live" ? "#2E855E" : HW_COLORS.orange },
                    ]}
                  >
                    {p.mode.toUpperCase()}
                  </Text>
                </View>
              </HwTicket>
            ))}
          </HwWell>
        </HwModule>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "transparent" },
  scroll: { padding: 14, gap: 14, maxWidth: 1280, width: "100%", alignSelf: "center" },
  heading: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5, color: HW_COLORS.ink },
  lcdLabel: { fontFamily: MONO_FONT, fontSize: 8.5, letterSpacing: 1.5, color: HW_COLORS.lcdMuted },
  lcdName: { fontSize: 22, fontWeight: "800", color: HW_COLORS.lcdText },
  lcdMeta: { fontFamily: MONO_FONT, fontSize: 10, color: HW_COLORS.mint },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  label: { fontSize: 13.5, fontWeight: "700", color: HW_COLORS.ink, flex: 1 },
  sub: { fontSize: 11, color: HW_COLORS.muted },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 5 },
  statusTxt: { fontFamily: MONO_FONT, fontSize: 9, fontWeight: "700" },
});
