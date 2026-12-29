import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/**
 * Clerk token cache using Expo SecureStore on iOS/Android.
 * On web, Clerk handles browser storage natively.
 */
export const tokenCache =
  Platform.OS === "web"
    ? undefined
    : {
        async getToken(key: string): Promise<string | null> {
          try {
            return await SecureStore.getItemAsync(key);
          } catch {
            return null;
          }
        },
        async saveToken(key: string, value: string): Promise<void> {
          try {
            await SecureStore.setItemAsync(key, value);
          } catch {
            // ignore storage write failures
          }
        },
        async clearToken(key: string): Promise<void> {
          try {
            await SecureStore.deleteItemAsync(key);
          } catch {
            // ignore storage clear failures
          }
        },
      };
