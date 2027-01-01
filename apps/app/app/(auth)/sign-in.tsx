import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useRouter } from "expo-router";
import { useAuth, useSignIn, useSignUp, useSSO } from "@clerk/clerk-expo";
import { HW_COLORS } from "@dayspace/shared";
import {
  DISPLAY_FONT,
  HwKeycap,
  HwLcd,
  HwModule,
  HwSpeaker,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
  useIsWide,
} from "@/components/HardwareUI";
import { APP_ENV } from "@/lib/env";

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const router = useRouter();
  const wide = useIsWide();
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();
  const { startSSOFlow } = useSSO();

  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerify, setPendingVerify] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (authLoaded && isSignedIn) {
      router.replace("/(tabs)");
    }
  }, [authLoaded, isSignedIn, router]);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);

  const handleGoogleLogin = async () => {
    if (googleBusy) return;
    if (authLoaded && isSignedIn) {
      router.replace("/(tabs)");
      return;
    }
    if (!signInLoaded || !signUpLoaded) return;
    setGoogleBusy(true);
    setErr(null);
    try {
      if (Platform.OS === "web") {
        const g = globalThis as unknown as { location?: { origin: string } };
        const origin = g.location?.origin || "http://localhost:8081";
        const redirectParams = {
          strategy: "oauth_google" as const,
          redirectUrl: `${origin}/sso-callback`,
          redirectUrlComplete: `${origin}/`,
        };
        if (mode === "signUp") {
          await signUp.authenticateWithRedirect(redirectParams);
        } else {
          await signIn.authenticateWithRedirect(redirectParams);
        }
        return;
      }

      // Omit hardcoded scheme so Expo Go uses exp://... and dev/standalone builds use dayspace://...
      const redirectUrl = AuthSession.makeRedirectUri({
        path: "sso-callback",
      });

      const { createdSessionId, setActive, signIn: ssoSignIn, signUp: ssoSignUp } =
        await startSSOFlow({
          strategy: "oauth_google",
          redirectUrl,
        });

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        router.replace("/(tabs)");
      } else {
        const status = ssoSignUp?.status || ssoSignIn?.status || "incomplete";
        const missing = ssoSignUp?.missingFields?.join(", ");
        setErr(
          missing
            ? `Google sign-in needs more fields (${missing}).`
            : `Google sign-in did not finish (status: ${status}).`
        );
      }
    } catch (e: unknown) {
      if (isAlreadySignedInError(e)) {
        router.replace("/(tabs)");
        return;
      }
      setErr(extractClerkError(e));
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleSignIn = async () => {
    if (!signInLoaded || !email.trim() || !password) return;
    if (authLoaded && isSignedIn) {
      router.replace("/(tabs)");
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      const attempt = await signIn.create({ identifier: email.trim(), password });
      if (attempt.status === "complete") {
        await setSignInActive({ session: attempt.createdSessionId });
        router.replace("/(tabs)");
      } else {
        setErr(`Additional step required (${attempt.status}).`);
      }
    } catch (e: unknown) {
      if (isAlreadySignedInError(e)) {
        router.replace("/(tabs)");
        return;
      }
      setErr(extractClerkError(e));
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async () => {
    if (!signUpLoaded || !email.trim() || !password) return;
    if (authLoaded && isSignedIn) {
      router.replace("/(tabs)");
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      await signUp.create({ emailAddress: email.trim(), password });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerify(true);
    } catch (e: unknown) {
      if (isAlreadySignedInError(e)) {
        router.replace("/(tabs)");
        return;
      }
      setErr(extractClerkError(e));
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    if (!signUpLoaded || !code.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      const attempt = await signUp.attemptEmailAddressVerification({ code: code.trim() });
      if (attempt.status === "complete") {
        await setSignUpActive({ session: attempt.createdSessionId });
        router.replace("/(tabs)");
      } else {
        setErr(`Verification status: ${attempt.status}`);
      }
    } catch (e: unknown) {
      setErr(extractClerkError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, wide && styles.scrollWide]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Left Graphite Hardware Hero */}
          <HwModule dark style={[styles.heroCard, wide && { flex: 1.05, minHeight: 480 }]}>
            <HwUnitHeader code="DSK-01" label="DAYSPACE // MK-IV" ledColor={HW_COLORS.orange} dark />
            <HwLcd style={styles.heroLcd}>
              <Text style={styles.kicker}>{"//"} PRIVATE OPERATING DECK</Text>
              <Text style={[styles.heroTitle, wide && { fontSize: 44, lineHeight: 48 }]}>
                Different worlds.{"\n"}
                One tactile <Text style={{ color: HW_COLORS.orange }}>desk.</Text>
              </Text>
              <Text style={styles.heroDesc}>
                14 modular instruments for tasks, planning, writing, 35mm memories, cinema, music, reading, travel, recipes, and safe AI.
              </Text>
              <Text style={styles.heroMeta}>API // {APP_ENV.apiUrl}</Text>
            </HwLcd>
            <View style={{ marginTop: "auto", gap: 8 }}>
              <HwSpeaker dark style={{ height: 22 }} />
              <View style={styles.footMeta}>
                <Text style={styles.footTxt}>AUTH // CLERK SECURED</Text>
                <Text style={styles.footTxt}>DB // NEON LAKEBASE</Text>
              </View>
            </View>
          </HwModule>

          {/* Right Putty Access Panel */}
          <HwModule
            style={[
              styles.formCard,
              wide && { flex: 0.95, justifyContent: "center", padding: 32 },
            ]}
          >
            <HwUnitHeader
              code="AUTH-00"
              label={mode === "signIn" ? "OPERATOR ACCESS" : "REGISTER UNIT"}
              ledColor={HW_COLORS.mint}
            />

            <HwWell style={styles.switchRow}>
              <HwKeycap
                label="Sign In"
                variant={mode === "signIn" ? "dark" : "light"}
                onPress={() => {
                  setMode("signIn");
                  setPendingVerify(false);
                  setErr(null);
                }}
                style={{ flex: 1 }}
              />
              <HwKeycap
                label="Sign Up"
                variant={mode === "signUp" ? "dark" : "light"}
                onPress={() => {
                  setMode("signUp");
                  setErr(null);
                }}
                style={{ flex: 1 }}
              />
            </HwWell>

            {/* Primary Clerk Google OAuth Keycap */}
            <HwKeycap
              variant="dark"
              disabled={googleBusy || busy}
              onPress={() => void handleGoogleLogin()}
              style={styles.googleBtn}
            >
              <View style={styles.googleInner}>
                <View style={styles.googleBadge}>
                  <Text style={styles.googleG}>G</Text>
                </View>
                <Text style={styles.googleTxt}>
                  {googleBusy ? "CONNECTING GOOGLE..." : "CONTINUE WITH GOOGLE"}
                </Text>
              </View>
            </HwKeycap>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerTxt}>OR EMAIL</Text>
              <View style={styles.dividerLine} />
            </View>

            {pendingVerify ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>VERIFICATION CODE</Text>
                <HwWell style={styles.inputWell}>
                  <TextInput
                    value={code}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                    placeholder="123456"
                    placeholderTextColor={HW_COLORS.subtle}
                    style={styles.input}
                  />
                </HwWell>
                {err && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{err}</Text>
                  </View>
                )}
                <HwKeycap
                  variant="orange"
                  label={busy ? "VERIFYING..." : "CONFIRM CODE"}
                  disabled={busy}
                  onPress={handleVerify}
                />
              </View>
            ) : (
              <View style={styles.fieldGroup}>
                <View>
                  <Text style={styles.label}>EMAIL</Text>
                  <HwWell style={styles.inputWell}>
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      placeholder="you@domain.com"
                      placeholderTextColor={HW_COLORS.subtle}
                      style={styles.input}
                    />
                  </HwWell>
                </View>
                <View>
                  <Text style={styles.label}>PASSWORD</Text>
                  <HwWell style={styles.inputWell}>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      placeholder="••••••••"
                      placeholderTextColor={HW_COLORS.subtle}
                      style={styles.input}
                      onSubmitEditing={mode === "signIn" ? handleSignIn : handleSignUp}
                    />
                  </HwWell>
                </View>

                {err && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{err}</Text>
                  </View>
                )}

                <HwKeycap
                  variant="orange"
                  label={
                    busy
                      ? "CONNECTING..."
                      : mode === "signIn"
                        ? "UNLOCK DECK"
                        : "CREATE ACCOUNT"
                  }
                  disabled={busy || googleBusy}
                  onPress={mode === "signIn" ? handleSignIn : handleSignUp}
                />
              </View>
            )}
          </HwModule>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function isAlreadySignedInError(err: unknown): boolean {
  if (err && typeof err === "object" && "errors" in err) {
    const errors = (err as { errors?: { code?: string }[] }).errors;
    return Boolean(
      errors?.some((item) => item.code === "session_exists" || item.code === "already_signed_in")
    );
  }
  return false;
}

function extractClerkError(err: unknown): string {
  if (err && typeof err === "object" && "errors" in err) {
    const errors = (err as { errors?: { code?: string; message?: string; longMessage?: string }[] })
      .errors;
    const first = errors?.[0];
    if (first) {
      const detail = first.longMessage || first.message || "Authentication failed.";
      return first.code ? `[${first.code}] ${detail}` : detail;
    }
  }
  return err instanceof Error ? err.message : "Authentication failed.";
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "transparent" },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 16,
    gap: 16,
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  scrollWide: {
    flexDirection: "row",
    alignItems: "stretch",
    maxWidth: 1120,
    padding: 28,
    gap: 20,
  },
  heroCard: { gap: 14 },
  heroLcd: { gap: 10, padding: 20 },
  kicker: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 2, color: HW_COLORS.mint },
  heroTitle: {
    fontFamily: DISPLAY_FONT,
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 34,
    letterSpacing: -0.9,
    color: HW_COLORS.lcdText,
  },
  heroDesc: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    lineHeight: 18,
    color: HW_COLORS.lcdMuted,
  },
  heroMeta: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    color: HW_COLORS.mint,
    marginTop: 4,
  },
  footMeta: { flexDirection: "row", justifyContent: "space-between" },
  footTxt: { fontFamily: MONO_FONT, fontSize: 9, letterSpacing: 1.5, color: HW_COLORS.silkMuted },
  formCard: { gap: 14 },
  switchRow: { flexDirection: "row", gap: 8, padding: 6 },
  googleBtn: { paddingVertical: 11 },
  googleInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  googleBadge: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  googleG: { fontSize: 13, fontWeight: "800", color: "#18191B" },
  googleTxt: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: "#FFFFFF",
  },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "rgba(24,25,27,0.16)" },
  dividerTxt: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    letterSpacing: 1.6,
    color: HW_COLORS.subtle,
  },
  fieldGroup: { gap: 12 },
  label: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: HW_COLORS.muted,
    marginBottom: 5,
  },
  inputWell: { paddingHorizontal: 12, paddingVertical: 10 },
  input: { fontSize: 15, color: HW_COLORS.ink, fontWeight: "500" },
  errorBox: {
    backgroundColor: "rgba(255,79,23,0.12)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: HW_COLORS.orange,
    padding: 10,
  },
  errorText: { fontFamily: MONO_FONT, fontSize: 11, color: "#B63108" },
});
