import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HW_COLORS } from "@dayspace/shared";
import { HwLed, MONO_FONT, triggerKeyHaptic, useIsWide } from "@/components/HardwareUI";

const TAB_ITEMS = [
  { name: "index", href: "/(tabs)" as const, label: "DECK", led: HW_COLORS.orange },
  { name: "tasks", href: "/(tabs)/tasks" as const, label: "TKT", led: "#1F5E5B" },
  { name: "planner", href: "/(tabs)/planner" as const, label: "CAL", led: HW_COLORS.cobalt },
  { name: "growth", href: "/(tabs)/growth" as const, label: "LOG", led: HW_COLORS.olive },
  { name: "journal", href: "/(tabs)/journal" as const, label: "FOL", led: HW_COLORS.terracotta },
  { name: "more", href: "/(tabs)/more" as const, label: "RACK", led: HW_COLORS.mint },
] as const;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const wide = useIsWide();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: "transparent" },
      }}
      tabBar={({ state }) => {
        if (wide) return null;
        return (
        <View style={[styles.dockOuter, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <View style={styles.dockChassis}>
            {state.routes.map((route, idx) => {
              const meta = TAB_ITEMS.find((t) => t.name === route.name);
              if (!meta) return null;
              const focused = state.index === idx;
              return (
                <Pressable
                  key={route.key}
                  onPress={() => {
                    triggerKeyHaptic(focused);
                    if (!focused) router.replace(meta.href);
                  }}
                  style={({ pressed }) => [
                    styles.key,
                    focused ? styles.keyActive : styles.keyIdle,
                    pressed && styles.keyPressed,
                  ]}
                >
                  <HwLed color={focused ? "#FFFFFF" : meta.led} size={5} />
                  <Text
                    style={[
                      styles.keyText,
                      { color: focused ? "#FFFFFF" : HW_COLORS.silkMuted },
                    ]}
                  >
                    {meta.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        );
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Deck" }} />
      <Tabs.Screen name="tasks" options={{ title: "Tasks" }} />
      <Tabs.Screen name="planner" options={{ title: "Planner" }} />
      <Tabs.Screen name="growth" options={{ title: "Growth" }} />
      <Tabs.Screen name="journal" options={{ title: "Journal" }} />
      <Tabs.Screen name="more" options={{ title: "Rack" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  dockOuter: {
    backgroundColor: HW_COLORS.putty,
    paddingHorizontal: 10,
    paddingTop: 6,
  },
  dockChassis: {
    flexDirection: "row",
    gap: 4,
    padding: 5,
    borderRadius: 12,
    backgroundColor: HW_COLORS.graphitePanel,
    borderWidth: 1,
    borderColor: HW_COLORS.graphiteBorder,
    borderBottomWidth: 3,
    borderBottomColor: "#090A0B",
  },
  key: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 9,
    borderRadius: 7,
    borderWidth: 1,
  },
  keyIdle: {
    backgroundColor: "#2C2F35",
    borderColor: "rgba(255,255,255,0.08)",
    borderBottomWidth: 2,
    borderBottomColor: "#0B0C0E",
  },
  keyActive: {
    backgroundColor: HW_COLORS.orange,
    borderColor: "#B63108",
    borderBottomWidth: 2,
    borderBottomColor: HW_COLORS.orangeLip,
  },
  keyPressed: {
    transform: [{ translateY: 1 }],
  },
  keyText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: "700",
    letterSpacing: 1,
  },
});
