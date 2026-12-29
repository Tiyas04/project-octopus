import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ClerkLoaded, ClerkProvider } from "@clerk/clerk-expo";
import { HW_COLORS } from "@dayspace/shared";
import { APP_ENV } from "@/lib/env";
import { tokenCache } from "@/lib/tokenCache";
import { AppDataProvider } from "@/providers/AppDataProvider";
import { HwLcd, HwModule, HwUnitHeader, MONO_FONT } from "@/components/HardwareUI";

function MissingConfigScreen() {
  return (
    <SafeAreaView style={styles.missingRoot}>
      <StatusBar style="light" />
      <HwModule dark style={styles.missingCard}>
        <HwUnitHeader code="SYS-00" label="BOOT ERROR" ledColor={HW_COLORS.orange} dark />
        <HwLcd style={styles.missingLcd}>
          <Text style={styles.missingTitle}>MISSING CLERK KEY</Text>
          <Text style={styles.missingBody}>
            Copy apps/app/.env.example to apps/app/.env and set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY
            and EXPO_PUBLIC_API_URL to boot DAYSPACE Mobile.
          </Text>
        </HwLcd>
      </HwModule>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  if (!APP_ENV.clerkPublishableKey) {
    return <MissingConfigScreen />;
  }

  return (
    <ClerkProvider publishableKey={APP_ENV.clerkPublishableKey} tokenCache={tokenCache}>
      <ClerkLoaded>
        <AppDataProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: HW_COLORS.putty },
            }}
          />
        </AppDataProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}

const styles = StyleSheet.create({
  missingRoot: {
    flex: 1,
    backgroundColor: HW_COLORS.graphite,
    justifyContent: "center",
    padding: 20,
  },
  missingCard: {
    maxWidth: 460,
    width: "100%",
    alignSelf: "center",
  },
  missingLcd: {
    gap: 10,
  },
  missingTitle: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
    color: HW_COLORS.orange,
  },
  missingBody: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 20,
    color: HW_COLORS.lcdText,
  },
});
