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
import { HW_COLORS } from "@dayspace/shared";
import {
  HwKeycap,
  HwLcd,
  HwModule,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

const PROMPTS = [
  "Plan my day",
  "Add a task to review notes tomorrow",
  "Summarize my journal",
];

export default function AIScreen() {
  const router = useRouter();
  const { client, snapshot, refresh, notify } = useAppData();
  const [provider, setProvider] = useState<"groq" | "gemini">("groq");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const conv = snapshot?.conversations[0];
  const messages = conv?.messages ?? [];

  const send = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;
    setSending(true);
    setInput("");
    try {
      await client.sendAIMessage({
        conversationId: conv?.id,
        message: clean,
        provider,
      });
      await refresh();
    } catch (e) {
      notify(e instanceof Error ? e.message : "AI call failed");
    } finally {
      setSending(false);
    }
  };

  const decide = async (actionId: string, decision: "confirm" | "reject") => {
    await client.decideAIAction(actionId, decision);
    await refresh();
    notify(decision === "confirm" ? "CONFIRMED" : "REJECTED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <HwModule dark style={{ gap: 10 }}>
            <HwUnitHeader
              code="CMD-14"
              label="AI TERMINAL"
              ledColor={HW_COLORS.mint}
              dark
              right={
                <HwKeycap
                  variant="dark"
                  label="Back"
                  onPress={() => router.back()}
                  style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                  textStyle={{ fontSize: 9 }}
                />
              }
            />
            <Text style={styles.heading}>DAYSPACE AI</Text>

            <HwWell dark style={styles.row}>
              {(["groq", "gemini"] as const).map((p) => (
                <HwKeycap
                  key={p}
                  label={p.toUpperCase()}
                  variant={provider === p ? "orange" : "dark"}
                  onPress={() => setProvider(p)}
                  style={{ flex: 1, paddingVertical: 7 }}
                  textStyle={{ fontSize: 9.5 }}
                />
              ))}
            </HwWell>
          </HwModule>

          <HwModule dark style={{ gap: 12 }}>
            <HwLcd style={{ minHeight: 280, gap: 14 }}>
              {messages.length === 0 ? (
                <Text style={styles.bootText}>
                  {"//"} SESSION READY · ENGINE: {provider.toUpperCase()}
                  {"\n"}Tap a prompt key below or type a command.
                </Text>
              ) : (
                messages.map((msg) => (
                  <View key={msg.id} style={styles.msgBlock}>
                    <Text
                      style={[
                        styles.roleTag,
                        { color: msg.role === "user" ? HW_COLORS.orange : HW_COLORS.mint },
                      ]}
                    >
                      {msg.role === "user" ? "USER ▸" : "UNIT ▸"}
                    </Text>
                    <Text style={styles.msgBody}>{msg.content}</Text>

                    {msg.proposals?.map((prop) => (
                      <View key={prop.id} style={styles.proposalBox}>
                        <Text style={styles.propType}>
                          {prop.actionType} [{prop.status}]
                        </Text>
                        <Text style={styles.propSum}>{prop.summary}</Text>
                        {prop.status === "PENDING" && (
                          <View style={styles.row}>
                            <HwKeycap
                              variant="orange"
                              label="Confirm"
                              onPress={() => void decide(prop.id, "confirm")}
                              style={{ flex: 1, paddingVertical: 7 }}
                              textStyle={{ fontSize: 9.5 }}
                            />
                            <HwKeycap
                              variant="dark"
                              label="Reject"
                              onPress={() => void decide(prop.id, "reject")}
                              style={{ flex: 1, paddingVertical: 7 }}
                              textStyle={{ fontSize: 9.5 }}
                            />
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                ))
              )}
              {sending && <Text style={styles.thinking}>{"//"} PROCESSING...</Text>}
            </HwLcd>

            <View style={{ gap: 6 }}>
              {PROMPTS.map((p) => (
                <HwKeycap
                  key={p}
                  variant="dark"
                  label={p}
                  onPress={() => void send(p)}
                  style={{ alignItems: "flex-start", paddingVertical: 8 }}
                  textStyle={{ fontSize: 9.5, letterSpacing: 0.4, textTransform: "none" }}
                />
              ))}
            </View>

            <View style={styles.row}>
              <HwWell dark style={{ flex: 1, paddingHorizontal: 10, paddingVertical: 8 }}>
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  placeholder=">_ Command..."
                  placeholderTextColor="#6A6962"
                  style={styles.input}
                  onSubmitEditing={() => void send(input)}
                />
              </HwWell>
              <HwKeycap
                variant="orange"
                label="Run"
                disabled={!input.trim() || sending}
                onPress={() => void send(input)}
              />
            </View>
          </HwModule>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HW_COLORS.graphite },
  scroll: { padding: 14, gap: 14, maxWidth: 1280, width: "100%", alignSelf: "center" },
  heading: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5, color: HW_COLORS.silk },
  row: { flexDirection: "row", gap: 6, alignItems: "center" },
  bootText: { fontFamily: MONO_FONT, fontSize: 11.5, lineHeight: 20, color: HW_COLORS.lcdMuted },
  msgBlock: { gap: 4, borderBottomWidth: 1, borderBottomColor: "rgba(44,224,160,0.14)", paddingBottom: 10 },
  roleTag: { fontFamily: MONO_FONT, fontSize: 9.5, fontWeight: "700", letterSpacing: 1.5 },
  msgBody: { fontSize: 13.5, lineHeight: 20, color: HW_COLORS.lcdText },
  proposalBox: {
    marginTop: 8,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(44,224,160,0.45)",
    backgroundColor: "#1B1E22",
    gap: 8,
  },
  propType: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.mint, fontWeight: "700" },
  propSum: { fontSize: 13, color: HW_COLORS.silk, fontWeight: "600" },
  thinking: { fontFamily: MONO_FONT, fontSize: 10, color: HW_COLORS.mint },
  input: { fontSize: 14, color: HW_COLORS.silk, fontFamily: MONO_FONT },
});
