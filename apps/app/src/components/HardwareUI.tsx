import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { HW_COLORS, HW_RADII } from "@dayspace/shared";

export const DISPLAY_FONT = Platform.select({
  web: "'Space Grotesk', system-ui, sans-serif",
  default: undefined,
});

export const SERIF_FONT = Platform.select({
  web: "'Fraunces', Georgia, serif",
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});

export const MONO_FONT = Platform.select({
  web: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export function useIsWide() {
  const { width } = useWindowDimensions();
  return width >= 860;
}

export function triggerKeyHaptic(heavy = false) {
  if (Platform.OS === "web") return;
  void Haptics.impactAsync(
    heavy ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
  );
}

export function HwLed({ color = HW_COLORS.mint, size = 8 }: { color?: string; size?: number }) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          borderWidth: 1,
          borderColor: "rgba(0,0,0,0.22)",
        },
        Platform.OS === "web"
          ? ({ boxShadow: `0 0 0 1px rgba(0,0,0,0.18), 0 0 7px ${color}` } as ViewStyle)
          : {
              shadowColor: color,
              shadowOpacity: 0.75,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 0 },
            },
      ]}
    />
  );
}

export function HwScrew({ dark = false }: { dark?: boolean }) {
  return (
    <View
      style={[
        {
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: dark ? "#3A3D43" : "#C4C0B6",
          borderWidth: 1,
          borderColor: dark ? "#0D0E10" : "#8F8B81",
        },
        Platform.OS === "web"
          ? ({
              background: dark
                ? "radial-gradient(circle at 35% 35%, #4A4D54, #141517)"
                : "radial-gradient(circle at 35% 35%, #F5F4EE, #B6B2A8)",
              boxShadow: dark
                ? "inset 0 1px 1.5px rgba(0,0,0,0.85)"
                : "inset 0 1px 1.5px rgba(24,25,27,0.45)",
            } as unknown as ViewStyle)
          : undefined,
      ]}
    />
  );
}

export function HwSpeaker({
  dark = false,
  style,
}: {
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  if (Platform.OS === "web") {
    return (
      <View
        style={[
          {
            height: 20,
            borderRadius: 4,
            backgroundImage: dark
              ? "radial-gradient(rgba(236,234,227,0.24) 1.35px, transparent 1.55px)"
              : "radial-gradient(rgba(24,25,27,0.34) 1.35px, transparent 1.55px)",
            backgroundSize: "6px 6px",
          } as unknown as ViewStyle,
          style,
        ]}
      />
    );
  }
  return (
    <View style={[styles.speakerNative, style]}>
      {Array.from({ length: 18 }).map((_, i) => (
        <View
          key={i}
          style={{
            width: 3,
            height: 3,
            borderRadius: 1.5,
            backgroundColor: dark ? "rgba(236,234,227,0.25)" : "rgba(24,25,27,0.28)",
          }}
        />
      ))}
    </View>
  );
}

export function HwModule({
  children,
  dark = false,
  style,
}: {
  children: React.ReactNode;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        dark ? styles.moduleDark : styles.moduleLight,
        Platform.OS === "web" &&
          ((dark
            ? {
                background: "linear-gradient(180deg, #25272C 0%, #1C1E22 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(0,0,0,0.45), 0 2px 0 #090A0B, 0 12px 26px -12px rgba(0,0,0,0.65)",
              }
            : {
                background: "linear-gradient(180deg, #ECEAE3 0%, #E1DFD7 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(24,25,27,0.06), 0 2px 0 #B3AFA5, 0 10px 22px -12px rgba(24,25,27,0.24)",
              }) as unknown as ViewStyle),
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function HwWell({
  children,
  dark = false,
  grid = false,
  paper = false,
  style,
}: {
  children: React.ReactNode;
  dark?: boolean;
  grid?: boolean;
  paper?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        dark ? styles.wellDark : paper ? styles.wellPaper : styles.wellLight,
        Platform.OS === "web" &&
          ((dark
            ? {
                boxShadow:
                  "inset 0 2px 8px rgba(0,0,0,0.75), 0 1px 0 rgba(255,255,255,0.05)",
              }
            : grid
              ? {
                  backgroundColor: "#ECEAE3",
                  backgroundImage:
                    "linear-gradient(rgba(24,25,27,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(24,25,27,0.055) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                  boxShadow:
                    "inset 0 1px 3px rgba(24,25,27,0.08), 0 1px 0 rgba(255,255,255,0.7)",
                }
              : paper
                ? {
                    backgroundColor: "#F4EFE3",
                    backgroundImage:
                      "radial-gradient(rgba(24,25,27,0.04) 0.75px, transparent 0.75px)",
                    backgroundSize: "14px 14px",
                    boxShadow: "inset 0 2px 6px rgba(24,25,27,0.06)",
                  }
                : {
                    boxShadow:
                      "inset 0 2px 5px rgba(24,25,27,0.12), 0 1px 0 rgba(255,255,255,0.72)",
                  }) as unknown as ViewStyle),
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function HwLcd({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.lcd,
        Platform.OS === "web" &&
          ({
            backgroundImage:
              "linear-gradient(rgba(44,224,160,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(44,224,160,0.045) 1px, transparent 1px)",
            backgroundSize: "6px 6px",
            boxShadow:
              "inset 0 3px 10px rgba(0,0,0,0.85), 0 1px 0 rgba(255,255,255,0.65)",
          } as unknown as ViewStyle),
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function HwTicket({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.ticket,
        Platform.OS === "web" &&
          ({
            boxShadow: "0 1px 0 rgba(255,255,255,0.8), 0 3px 0 #C7C3B9",
          } as unknown as ViewStyle),
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function HwKeycap({
  label,
  onPress,
  variant = "light",
  disabled = false,
  style,
  textStyle,
  children,
}: {
  label?: string;
  onPress?: () => void;
  variant?: "light" | "dark" | "orange";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
}) {
  const baseStyle =
    variant === "orange"
      ? styles.keycapOrange
      : variant === "dark"
        ? styles.keycapDark
        : styles.keycapLight;
  const labelColor = variant === "light" ? HW_COLORS.ink : "#FFFFFF";

  const webSkin =
    Platform.OS === "web"
      ? ((variant === "orange"
          ? {
              background: "linear-gradient(180deg, #FF6432 0%, #E94310 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,220,200,0.55), 0 2px 0 #9D2906, 0 5px 12px rgba(255,79,23,0.22)",
              cursor: disabled ? "not-allowed" : "pointer",
            }
          : variant === "dark"
            ? {
                background: "linear-gradient(180deg, #2D3036 0%, #222428 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.14), 0 2px 0 #0B0C0E, 0 4px 10px rgba(0,0,0,0.35)",
                cursor: disabled ? "not-allowed" : "pointer",
              }
            : {
                background: "linear-gradient(180deg, #F6F5F0 0%, #E7E5DE 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.95), 0 2px 0 #AEAAA0, 0 4px 8px rgba(24,25,27,0.09)",
                cursor: disabled ? "not-allowed" : "pointer",
              }) as unknown as ViewStyle)
      : undefined;

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        triggerKeyHaptic(variant === "orange");
        onPress?.();
      }}
      style={({ pressed }) => [
        baseStyle,
        webSkin,
        pressed && !disabled && styles.keycapPressed,
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {children ?? (
        <Text style={[styles.keycapLabel, { color: labelColor }, textStyle]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function HwUnitHeader({
  code,
  label,
  ledColor,
  dark = false,
  right,
}: {
  code: string;
  label: string;
  ledColor: string;
  dark?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.headerRow}>
      <View style={styles.headerLeft}>
        <HwLed color={ledColor} size={7} />
        <Text
          style={[
            styles.unitCode,
            { color: dark ? HW_COLORS.silkMuted : HW_COLORS.muted },
          ]}
        >
          {code} {"//"} {label}
        </Text>
      </View>
      {right ?? <HwScrew dark={dark} />}
    </View>
  );
}

/**
 * Floating Top Hardware Instrument Strip — mirrors apps/web AppShell.tsx
 */
export function HwTopBar({
  code,
  label,
  ledColor,
  isHome = false,
  dark = false,
  right,
}: {
  code: string;
  label: string;
  ledColor: string;
  isHome?: boolean;
  dark?: boolean;
  right?: React.ReactNode;
}) {
  const router = useRouter();
  const wide = useIsWide();

  return (
    <View style={styles.topBarOuter}>
      <HwModule dark={dark} style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <HwKeycap
            variant={isHome ? "orange" : dark ? "dark" : "light"}
            label="Deck"
            onPress={() => router.replace("/(tabs)")}
            style={{ paddingHorizontal: 11, paddingVertical: 6 }}
            textStyle={{ fontSize: 10 }}
          />
          <HwWell dark={dark} style={styles.topUnitPill}>
            <HwLed color={ledColor} size={7} />
            <Text style={[styles.topUnitCode, dark && { color: HW_COLORS.silk }]}>{code}</Text>
            {wide && (
              <Text style={[styles.topUnitLabel, dark && { color: HW_COLORS.silkMuted }]}>
                {"//"} {label}
              </Text>
            )}
          </HwWell>
        </View>

        {wide && (
          <HwWell dark={dark} style={styles.topQuickTray}>
            {[
              { href: "/(tabs)/planner" as const, label: "CAL", dot: HW_COLORS.cobalt },
              { href: "/(tabs)/tasks" as const, label: "TKT", dot: "#1F5E5B" },
              { href: "/(tabs)/journal" as const, label: "FOL", dot: HW_COLORS.terracotta },
              { href: "/music" as const, label: "TAP", dot: "#FF7B29" },
              { href: "/ai" as const, label: "AI", dot: HW_COLORS.mint },
            ].map((k) => (
              <Pressable
                key={k.label}
                onPress={() => router.push(k.href)}
                style={styles.topQuickBtn}
              >
                <HwLed color={k.dot} size={5} />
                <Text
                  style={[
                    styles.topQuickTxt,
                    { color: dark ? HW_COLORS.silkMuted : HW_COLORS.muted },
                  ]}
                >
                  {k.label}
                </Text>
              </Pressable>
            ))}
          </HwWell>
        )}

        <View style={styles.topBarRight}>
          {right ?? (
            <>
              <HwKeycap
                variant={dark ? "dark" : "light"}
                label="Rack"
                onPress={() => router.push("/(tabs)/more")}
                style={{ paddingHorizontal: 10, paddingVertical: 6 }}
                textStyle={{ fontSize: 9.5 }}
              />
              <HwKeycap
                variant={dark ? "dark" : "light"}
                label="SYS"
                onPress={() => router.push("/settings")}
                style={{ paddingHorizontal: 9, paddingVertical: 6 }}
                textStyle={{ fontSize: 9.5 }}
              />
            </>
          )}
        </View>
      </HwModule>
    </View>
  );
}

const styles = StyleSheet.create({
  moduleLight: {
    backgroundColor: HW_COLORS.panelTop,
    borderRadius: HW_RADII.module,
    borderWidth: 1,
    borderColor: HW_COLORS.puttyBorder,
    borderBottomWidth: 2,
    borderBottomColor: HW_COLORS.panelShadowLip,
    padding: 15,
  },
  moduleDark: {
    backgroundColor: HW_COLORS.graphitePanel,
    borderRadius: HW_RADII.module,
    borderWidth: 1,
    borderColor: HW_COLORS.graphiteBorder,
    borderBottomWidth: 2,
    borderBottomColor: "#090A0B",
    padding: 15,
  },
  wellLight: {
    backgroundColor: HW_COLORS.well,
    borderRadius: HW_RADII.well,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.13)",
    padding: 10,
  },
  wellDark: {
    backgroundColor: HW_COLORS.graphiteWell,
    borderRadius: HW_RADII.well,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    padding: 10,
  },
  wellPaper: {
    backgroundColor: HW_COLORS.paper,
    borderRadius: HW_RADII.well,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.15)",
    padding: 12,
  },
  lcd: {
    backgroundColor: HW_COLORS.lcdBg,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: HW_COLORS.lcdBorder,
    padding: 16,
  },
  ticket: {
    backgroundColor: HW_COLORS.ticket,
    borderRadius: HW_RADII.ticket,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.16)",
    borderBottomWidth: 2,
    borderBottomColor: "#C7C3B9",
    padding: 12,
  },
  keycapLight: {
    backgroundColor: "#F4F3EE",
    borderRadius: HW_RADII.keycap,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.18)",
    borderBottomWidth: 2,
    borderBottomColor: "#AEAAA0",
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  keycapDark: {
    backgroundColor: "#2C2F35",
    borderRadius: HW_RADII.keycap,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderBottomWidth: 2,
    borderBottomColor: "#0B0C0E",
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  keycapOrange: {
    backgroundColor: HW_COLORS.orange,
    borderRadius: HW_RADII.keycap,
    borderWidth: 1,
    borderColor: "#B63108",
    borderBottomWidth: 2,
    borderBottomColor: HW_COLORS.orangeLip,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  keycapPressed: {
    transform: [{ translateY: 1.5 }],
  },
  keycapLabel: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  unitCode: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: "700",
    letterSpacing: 1.7,
    textTransform: "uppercase",
  },
  speakerNative: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    alignItems: "center",
    paddingVertical: 4,
  },
  topBarOuter: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 2,
    maxWidth: 1440,
    width: "100%",
    alignSelf: "center",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  topBarLeft: { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 },
  topBarRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  topUnitPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 6,
    paddingHorizontal: 11,
  },
  topUnitCode: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: HW_COLORS.ink,
  },
  topUnitLabel: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    color: HW_COLORS.muted,
  },
  topQuickTray: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  topQuickBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
  },
  topQuickTxt: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
});
