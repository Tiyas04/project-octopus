import React, { useEffect, useRef, useState } from "react";
import { Platform, SafeAreaView, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useAuth, useClerk } from "@clerk/clerk-expo";
import { HW_COLORS } from "@dayspace/shared";
import { HwKeycap, HwLcd, HwModule, HwUnitHeader, MONO_FONT } from "@/components/HardwareUI";

WebBrowser.maybeCompleteAuthSession();

function extractClerkError(err: unknown): string {
  if (err && typeof err === "object" && "errors" in err) {
    const errors = (err as { errors?: { code?: string; message?: string; longMessage?: string }[] })
      .errors;
    const first = errors?.[0];
    if (first) {
      const detail = first.longMessage || first.message || "OAuth callback failed.";
      return first.code ? `[${first.code}] ${detail}` : detail;
    }
  }
  return err instanceof Error ? err.message : "OAuth callback failed.";
}

export default function SSOCallbackScreen() {
  const router = useRouter();
  const clerk = useClerk();
  const { isSignedIn, isLoaded } = useAuth();
  const handledRef = useRef(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;

    if (clerk.isSignedIn || isSignedIn) {
      router.replace("/(tabs)");
      return;
    }

    if (Platform.OS !== "web") {
      // Native SSO completes inside startSSOFlow's openAuthSessionAsync;
      // if this route opened via deep link without a session, return to sign-in.
      router.replace("/(auth)/sign-in");
      return;
    }

    if (handledRef.current) return;
    handledRef.current = true;

    let active = true;
    const finish = async () => {
      try {
        await clerk.handleRedirectCallback({
          signInUrl: "/sign-in",
          signUpUrl: "/sign-in",
          signInFallbackRedirectUrl: "/",
          signUpFallbackRedirectUrl: "/",
        });
        if (!active) return;
        if (clerk.isSignedIn) {
          router.replace("/(tabs)");
        } else {
          setErr(
            "Clerk completed the redirect without creating a session. Check that your Google account is allowed and that http://localhost:8081/sso-callback is permitted in Clerk."
          );
        }
      } catch (e: unknown) {
        if (!active) return;
        setErr(extractClerkError(e));
      }
    };
    void finish();

    return () => {
      active = false;
    };
  }, [clerk, isLoaded, isSignedIn, router]);

  return (
    <SafeAreaView style={styles.root}>
      <HwModule dark style={styles.card}>
        <HwUnitHeader
          code="AUTH-00"
          label={err ? "OAUTH ERROR" : "OAUTH HANDSHAKE"}
          ledColor={err ? HW_COLORS.orange : HW_COLORS.mint}
          dark
        />
        <HwLcd style={styles.lcd}>
          <Text style={[styles.title, err ? styles.titleErr : null]}>
            {err ? "GOOGLE SIGN-IN FAILED" : "VERIFYING GOOGLE SESSION..."}
          </Text>
          <Text style={styles.sub}>
            {err || "Completing Clerk SSO handshake and mounting your desk."}
          </Text>
        </HwLcd>
        {err ? (
          <HwKeycap
            variant="orange"
            label="BACK TO SIGN IN"
            onPress={() => router.replace("/(auth)/sign-in")}
          />
        ) : null}
      </HwModule>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: HW_COLORS.graphite,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    maxWidth: 440,
    width: "100%",
    alignSelf: "center",
    gap: 12,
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
  titleErr: {
    color: HW_COLORS.orange,
  },
  sub: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    lineHeight: 18,
    color: HW_COLORS.lcdMuted,
  },
});
