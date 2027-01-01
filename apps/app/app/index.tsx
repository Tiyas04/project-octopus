import React from "react";
import { SafeAreaView, StyleSheet, Text } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "@clerk/clerk-expo";
import { HW_COLORS } from "@dayspace/shared";
import { HwLcd, HwModule, HwUnitHeader, MONO_FONT } from "@/components/HardwareUI";

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.root}>
        <HwModule dark style={styles.card}>
          <HwUnitHeader code="SYS-00" label="BOOTING DECK" ledColor={HW_COLORS.mint} dark />
          <HwLcd style={styles.lcd}>
            <Text style={styles.title}>SYNCING SESSION...</Text>
            <Text style={styles.sub}>Checking Clerk authentication state.</Text>
          </HwLcd>
        </HwModule>
      </SafeAreaView>
    );
  }

  if (isSignedIn) {
    return <Redirect href="/(tabs)" />;
  }
  return <Redirect href="/(auth)/sign-in" />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: HW_COLORS.graphite,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    maxWidth: 420,
    width: "100%",
    alignSelf: "center",
  },
  lcd: {
    gap: 8,
  },
  title: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.6,
    color: HW_COLORS.mint,
  },
  sub: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: HW_COLORS.lcdMuted,
  },
});
