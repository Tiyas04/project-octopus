import { WORLDS, type WorldMeta } from "@dayspace/shared";

export interface DayspaceAppManifest {
  name: string;
  version: string;
  status: "placeholder";
  targetPlatforms: readonly ("desktop" | "ios" | "android")[];
  modules: readonly WorldMeta[];
}

export const DAYSPACE_APP_MANIFEST: DayspaceAppManifest = {
  name: "DAYSPACE App",
  version: "0.1.0",
  status: "placeholder",
  targetPlatforms: ["desktop", "ios", "android"],
  modules: WORLDS,
};
