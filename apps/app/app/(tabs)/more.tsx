import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { HW_COLORS } from "@dayspace/shared";
import {
  DISPLAY_FONT,
  HwKeycap,
  HwLed,
  HwModule,
  HwTopBar,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
  useIsWide,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

export default function RackScreen() {
  const router = useRouter();
  const wide = useIsWide();
  const { snapshot, providers } = useAppData();

  const liveProviders = providers.filter((p) => p.mode === "live").length;

  const cartridges = [
    {
      code: "FLM-06",
      title: "Memory Vault",
      sub: `${snapshot?.photos.length ?? 0} frames · 35mm roll`,
      led: HW_COLORS.amber,
      href: "/memories" as const,
      dark: true,
    },
    {
      code: "CRT-07",
      title: "Cinema & TV",
      sub: `${snapshot?.watchlist.length ?? 0} queued · TMDB live`,
      led: HW_COLORS.ruby,
      href: "/cinema" as const,
      dark: true,
    },
    {
      code: "TAP-08",
      title: "Music Room",
      sub: "Jamendo MP3 · Spotify",
      led: "#FF7B29",
      href: "/music" as const,
      dark: true,
    },
    {
      code: "LIB-09",
      title: "Reading Room",
      sub: `${snapshot?.books.length ?? 0} books · Open Library`,
      led: "#7C5332",
      href: "/reading" as const,
      dark: false,
    },
    {
      code: "RDO-10",
      title: "Chill Zone",
      sub: `${snapshot?.chillActivities.length ?? 0} resets`,
      led: "#2C8A78",
      href: "/chill" as const,
      dark: false,
    },
    {
      code: "GPS-11",
      title: "Travel & Places",
      sub: `${snapshot?.trips.length ?? 0} routes · ${snapshot?.savedPlaces.length ?? 0} pins`,
      led: "#2D6485",
      href: "/travel" as const,
      dark: false,
    },
    {
      code: "LAB-12",
      title: "Learning & Skills",
      sub: `${snapshot?.learningGoals.length ?? 0} dossiers`,
      led: "#49509A",
      href: "/learning" as const,
      dark: false,
    },
    {
      code: "KTC-13",
      title: "Food & Recipes",
      sub: `${snapshot?.recipes.length ?? 0} saved · TheMealDB`,
      led: "#D95124",
      href: "/food" as const,
      dark: false,
    },
    {
      code: "CMD-14",
      title: "DAYSPACE AI",
      sub: "OLED terminal · confirm gate",
      led: HW_COLORS.mint,
      href: "/ai" as const,
      dark: true,
    },
    {
      code: "SYS-00",
      title: "Settings & Keys",
      sub: `${liveProviders}/${providers.length} providers live`,
      led: HW_COLORS.orange,
      href: "/settings" as const,
      dark: true,
    },
  ];

  return (
    <SafeAreaView style={styles.root}>
      <HwTopBar code="RACK" label="All 14 Worlds" ledColor={HW_COLORS.mint} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <HwModule dark style={{ gap: 10 }}>
          <HwUnitHeader code="RACK" label="ALL 14 WORLDS LOADED" ledColor={HW_COLORS.mint} dark />
          <Text style={styles.heading}>Module Rack</Text>
          <Text style={styles.sub}>
            Full feature parity with @dayspace/web. Tap any cartridge to open.
          </Text>
        </HwModule>

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="SLOTS" label={`${cartridges.length} CARTRIDGES`} ledColor={HW_COLORS.orange} />
          <HwWell style={[styles.grid, wide && styles.gridWide]}>
            {cartridges.map((c) => (
              <HwKeycap
                key={c.code}
                variant={c.dark ? "dark" : "light"}
                onPress={() => router.push(c.href)}
                style={[styles.card, wide && styles.cardWide]}
              >
                <View style={styles.cardTop}>
                  <HwLed color={c.led} size={7} />
                  <Text
                    style={[
                      styles.code,
                      { color: c.dark ? HW_COLORS.silkMuted : HW_COLORS.muted },
                    ]}
                  >
                    {c.code}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.title,
                    { color: c.dark ? HW_COLORS.silk : HW_COLORS.ink },
                  ]}
                >
                  {c.title}
                </Text>
                <Text
                  style={[
                    styles.meta,
                    { color: c.dark ? HW_COLORS.silkMuted : HW_COLORS.muted },
                  ]}
                >
                  {c.sub}
                </Text>
              </HwKeycap>
            ))}
          </HwWell>
        </HwModule>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "transparent" },
  scroll: { padding: 14, gap: 14, maxWidth: 1440, width: "100%", alignSelf: "center" },
  heading: { fontFamily: DISPLAY_FONT, fontSize: 28, fontWeight: "700", letterSpacing: -0.6, color: HW_COLORS.silk },
  sub: { fontFamily: MONO_FONT, fontSize: 10.5, color: HW_COLORS.silkMuted, lineHeight: 16 },
  grid: { gap: 10 },
  gridWide: { flexDirection: "row", flexWrap: "wrap" },
  card: { alignItems: "flex-start", gap: 4, padding: 14 },
  cardWide: { width: "32.3%" },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 4 },
  code: { fontFamily: MONO_FONT, fontSize: 9.5, fontWeight: "700", letterSpacing: 1.4 },
  title: { fontSize: 18, fontWeight: "800" },
  meta: { fontFamily: MONO_FONT, fontSize: 10 },
});
