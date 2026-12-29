import { Stack } from "expo-router";
import { HW_COLORS } from "@dayspace/shared";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: HW_COLORS.putty },
      }}
    />
  );
}
