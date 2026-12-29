import { Platform } from "react-native";

export const APP_ENV = {
  apiUrl:
    (process.env.EXPO_PUBLIC_API_URL || "").trim().replace(/\/+$/, "") ||
    (Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000"),
  clerkPublishableKey: (process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || "").trim(),
} as const;
