import React, { useState } from "react";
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
import { useRouter } from "expo-router";
import { useSignIn, useSignUp } from "@clerk/clerk-expo";
import { HW_COLORS } from "@dayspace/shared";
import {
  HwKeycap,
  HwLcd,
  HwModule,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { APP_ENV } from "@/lib/env";

export default function SignInScreen() {
  const router = useRouter();
  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();

  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerify, setPendingVerify] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSignIn = async () => {
    if (!signInLoaded || !email.trim() || !password) return;
    setBusy(true);
    setErr(null);
    try {
      const attempt = await signIn.create({
        identifier: email.trim(),
        password,
      });
      if (attempt.status === "complete") {
        await setSignInActive({ session: attempt.createdSessionId });
        router.replace("/(tabs)");
      } else {
        setErr(`Additional step required (${attempt.status}).`);
      }
    } catch (e: unknown) {
      setErr(extractClerkError(e));
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async () => {
    if (!signUpLoaded || !email.trim() || !password) return;
    setBusy(true);
    setErr(null);
    try {
      await signUp.create({ emailAddress: email.trim(), password });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerify(true);
    } catch (e: unknown) {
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
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <HwModule dark style={styles.heroCard}>
            <HwUnitHeader code="DSK-01" label="DAYSPACE MK-IV" ledColor={HW_COLORS.orange} dark />
            <HwLcd style={styles.heroLcd}>
              <Text style={styles.kicker}>{"//"} PRIVATE OPERATING DECK</Text>
              <Text style={styles.heroTitle}>
                Different worlds.{"\n"}
                One tactile <Text style={{ color: HW_COLORS.orange }}>desk.</Text>
              </Text>
              <Text style={styles.heroMeta}>API: {APP_ENV.apiUrl}</Text>
            </HwLcd>
          </HwModule>

          <HwModule style={styles.formCard}>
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
                  disabled={busy}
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

function extractClerkError(err: unknown): string {
  if (err && typeof err === "object" && "errors" in err) {
    const errors = (err as { errors?: { message?: string }[] }).errors;
    if (errors?.[0]?.message) return errors[0].message;
  }
  return err instanceof Error ? err.message : "Authentication failed.";
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HW_COLORS.putty },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 16,
    gap: 14,
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  heroCard: { gap: 4 },
  heroLcd: { gap: 8 },
  kicker: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 2,
    color: HW_COLORS.mint,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 33,
    letterSpacing: -0.6,
    color: HW_COLORS.lcdText,
  },
  heroMeta: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: HW_COLORS.lcdMuted,
    marginTop: 4,
  },
  formCard: { gap: 14 },
  switchRow: { flexDirection: "row", gap: 8, padding: 6 },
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
  input: {
    fontSize: 15,
    color: HW_COLORS.ink,
    fontWeight: "500",
  },
  errorBox: {
    backgroundColor: "rgba(255,79,23,0.12)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: HW_COLORS.orange,
    padding: 10,
  },
  errorText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: "#B63108",
  },
});
