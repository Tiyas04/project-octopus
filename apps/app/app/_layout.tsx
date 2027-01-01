import React, { useEffect } from "react";
import { Platform, SafeAreaView, StyleSheet, Text } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ClerkLoaded, ClerkProvider } from "@clerk/clerk-expo";
import { HW_COLORS } from "@dayspace/shared";
import { APP_ENV } from "@/lib/env";
import { tokenCache } from "@/lib/tokenCache";
import { AppDataProvider } from "@/providers/AppDataProvider";
import { HwLcd, HwModule, HwUnitHeader, MONO_FONT } from "@/components/HardwareUI";

function useWebDesignTokens() {
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const g = globalThis as unknown as {
      document?: {
        getElementById: (id: string) => unknown;
        createElement: (tag: string) => {
          id: string;
          rel?: string;
          href?: string;
          textContent?: string;
        };
        head: { appendChild: (el: unknown) => void };
      };
    };
    const doc = g.document;
    if (!doc) return;

    if (!doc.getElementById("dayspace-hw-fonts")) {
      const link = doc.createElement("link");
      link.id = "dayspace-hw-fonts";
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap";
      doc.head.appendChild(link);
    }

    if (!doc.getElementById("dayspace-hw-styles")) {
      const style = doc.createElement("style");
      style.id = "dayspace-hw-styles";
      style.textContent = `
        body, #root {
          background-color: #D2CFC7;
          background-image: radial-gradient(rgba(24, 25, 27, 0.095) 0.85px, transparent 0.85px);
          background-size: 18px 18px;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          color: #18191B;
        }
        ::selection {
          background: #FF4F17;
          color: #FFFFFF;
        }
        input, textarea {
          outline: none;
        }
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(24, 25, 27, 0.22);
          border-radius: 9999px;
        }
      `;
      doc.head.appendChild(style);
    }
  }, []);
}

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
            and EXPO_PUBLIC_API_URL to boot DAYSPACE.
          </Text>
        </HwLcd>
      </HwModule>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  useWebDesignTokens();

  if (!APP_ENV.clerkPublishableKey) {
    return <MissingConfigScreen />;
  }

  return (
    <ClerkProvider
      publishableKey={APP_ENV.clerkPublishableKey}
      tokenCache={tokenCache}
      signInUrl="/sign-in"
      signUpUrl="/sign-in"
    >
      <ClerkLoaded>
        <AppDataProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "transparent" },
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
