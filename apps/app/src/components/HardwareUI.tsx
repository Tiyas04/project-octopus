import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import * as Haptics from "expo-haptics";
import { HW_COLORS, HW_RADII } from "@dayspace/shared";

export const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "ui-monospace, SFMono-Regular, Menlo, monospace",
});

export function triggerKeyHaptic(heavy = false) {
  if (Platform.OS === "web") return;
  void Haptics.impactAsync(
    heavy ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
  );
}

export function HwLed({ color = HW_COLORS.mint, size = 8 }: { color?: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        borderWidth: 1,
        borderColor: "rgba(0,0,0,0.25)",
        shadowColor: color,
        shadowOpacity: 0.75,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 0 },
      }}
    />
  );
}

export function HwScrew({ dark = false }: { dark?: boolean }) {
  return (
    <View
      style={{
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: dark ? "#3A3D43" : "#B6B2A8",
        borderWidth: 1,
        borderColor: dark ? "#0D0E10" : "#8F8B81",
      }}
    />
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
    <View style={[dark ? styles.moduleDark : styles.moduleLight, style]}>
      {children}
    </View>
  );
}

export function HwWell({
  children,
  dark = false,
  style,
}: {
  children: React.ReactNode;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[dark ? styles.wellDark : styles.wellLight, style]}>{children}</View>;
}

export function HwLcd({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.lcd, style]}>{children}</View>;
}

export function HwTicket({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.ticket, style]}>{children}</View>;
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

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        triggerKeyHaptic(variant === "orange");
        onPress?.();
      }}
      style={({ pressed }) => [
        baseStyle,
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
        <HwLed color={ledColor} />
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

const styles = StyleSheet.create({
  moduleLight: {
    backgroundColor: HW_COLORS.panelTop,
    borderRadius: HW_RADII.module,
    borderWidth: 1,
    borderColor: HW_COLORS.puttyBorder,
    borderBottomWidth: 3,
    borderBottomColor: HW_COLORS.panelShadowLip,
    padding: 14,
  },
  moduleDark: {
    backgroundColor: HW_COLORS.graphitePanel,
    borderRadius: HW_RADII.module,
    borderWidth: 1,
    borderColor: HW_COLORS.graphiteBorder,
    borderBottomWidth: 3,
    borderBottomColor: "#090A0B",
    padding: 14,
  },
  wellLight: {
    backgroundColor: HW_COLORS.well,
    borderRadius: HW_RADII.well,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.14)",
    padding: 10,
  },
  wellDark: {
    backgroundColor: HW_COLORS.graphiteWell,
    borderRadius: HW_RADII.well,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 10,
  },
  lcd: {
    backgroundColor: HW_COLORS.lcdBg,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: HW_COLORS.lcdBorder,
    padding: 14,
  },
  ticket: {
    backgroundColor: HW_COLORS.ticket,
    borderRadius: HW_RADII.ticket,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.16)",
    borderBottomWidth: 3,
    borderBottomColor: "#C7C3B9",
    padding: 12,
  },
  keycapLight: {
    backgroundColor: "#F4F3EE",
    borderRadius: HW_RADII.keycap,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.18)",
    borderBottomWidth: 3,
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
    borderBottomWidth: 3,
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
    borderBottomWidth: 3,
    borderBottomColor: HW_COLORS.orangeLip,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  keycapPressed: {
    transform: [{ translateY: 1.5 }],
    borderBottomWidth: 1,
  },
  keycapLabel: {
    fontFamily: MONO_FONT,
    fontSize: 11,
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
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.6,
    textTransform: "uppercase",
  },
});
