/**
 * DAYSPACE Server Environment Configuration Helper
 * Keeps all private API keys strictly server-side and exposes typed readiness
 * flags so modules gracefully fall back to local/demo mode when keys are absent.
 */

export interface ProviderStatus {
  id: string;
  label: string;
  module: string;
  configured: boolean;
  priority: "P0" | "P1" | "P2" | "P3";
  envKeys: string[];
  mode: "live" | "demo";
}

function present(key: string): boolean {
  const val = process.env[key];
  return typeof val === "string" && val.trim().length > 0;
}

export const serverEnv = {
  get appUrl() {
    return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  },
  get runtimeMode(): "demo" | "production" {
    return process.env.DAYSPACE_RUNTIME_MODE === "production" ? "production" : "demo";
  },
  get isClerkConfigured() {
    return present("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY") && present("CLERK_SECRET_KEY");
  },
  get isDatabaseConfigured() {
    return present("DATABASE_URL");
  },
  get isNeonAuthConfigured() {
    return present("NEON_AUTH_BASE_URL") && present("NEON_AUTH_COOKIE_SECRET");
  },
  get isNeonStorageConfigured() {
    return (
      present("AWS_ACCESS_KEY_ID") &&
      present("AWS_SECRET_ACCESS_KEY") &&
      present("AWS_ENDPOINT_URL_S3") &&
      present("AWS_REGION")
    );
  },
  get isNeonFunctionsConfigured() {
    return present("NEON_BRANCH_ID") && present("NEON_FUNCTION_HOST_SUFFIX");
  },
  get isNeonAIGatewayConfigured() {
    return present("NEON_AI_GATEWAY_BASE_URL") && present("NEON_AI_GATEWAY_TOKEN");
  },
  get isNeonRealtimeConfigured() {
    return present("NEON_REALTIME_URL") && present("NEON_REALTIME_SECRET");
  },
  get isCloudinaryConfigured() {
    return (
      present("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME") &&
      present("CLOUDINARY_API_KEY") &&
      present("CLOUDINARY_API_SECRET")
    );
  },
  get isGroqConfigured() {
    return present("GROQ_API_KEY");
  },
  get groqModel() {
    return process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  },
  get isGeminiConfigured() {
    return present("GEMINI_API_KEY");
  },
  get geminiModel() {
    return process.env.GEMINI_MODEL || "gemini-2.5-flash";
  },
  get isTmdbConfigured() {
    return present("TMDB_READ_ACCESS_TOKEN") || present("TMDB_API_KEY");
  },
  get openLibraryUserAgent() {
    return process.env.OPEN_LIBRARY_USER_AGENT || "DAYSPACE/1.0 (https://localhost:3000)";
  },
  get isJamendoConfigured() {
    return present("JAMENDO_CLIENT_ID");
  },
  get isSpotifyConfigured() {
    return present("SPOTIFY_CLIENT_ID") && present("SPOTIFY_CLIENT_SECRET");
  },
  get isMapConfigured() {
    return present("MAP_PROVIDER_API_KEY");
  },
  get isRecipeConfigured() {
    return present("RECIPE_PROVIDER_API_KEY");
  },
};

export function getProviderStatuses(): ProviderStatus[] {
  return [
    {
      id: "clerk",
      label: "Clerk Auth (Active)",
      module: "Authentication",
      configured: serverEnv.isClerkConfigured,
      priority: "P0",
      envKeys: ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY"],
      mode: serverEnv.isClerkConfigured ? "live" : "demo",
    },
    {
      id: "neon",
      label: "Lakebase Postgres (Neon)",
      module: "Database",
      configured: serverEnv.isDatabaseConfigured,
      priority: "P0",
      envKeys: ["DATABASE_URL", "DATABASE_URL_UNPOOLED"],
      mode: serverEnv.isDatabaseConfigured ? "live" : "demo",
    },
    {
      id: "cloudinary",
      label: "Cloudinary",
      module: "Memory Vault",
      configured: serverEnv.isCloudinaryConfigured,
      priority: "P0",
      envKeys: ["NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"],
      mode: serverEnv.isCloudinaryConfigured ? "live" : "demo",
    },
    {
      id: "neon_storage",
      label: "Neon Object Storage",
      module: "File Uploads (uploads)",
      configured: serverEnv.isNeonStorageConfigured,
      priority: "P0",
      envKeys: ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_ENDPOINT_URL_S3", "AWS_REGION"],
      mode: serverEnv.isNeonStorageConfigured ? "live" : "demo",
    },
    {
      id: "groq",
      label: "Groq AI",
      module: "DAYSPACE AI (Primary)",
      configured: serverEnv.isGroqConfigured,
      priority: "P0",
      envKeys: ["GROQ_API_KEY", "GROQ_MODEL"],
      mode: serverEnv.isGroqConfigured ? "live" : "demo",
    },
    {
      id: "gemini",
      label: "Google Gemini",
      module: "DAYSPACE AI (Secondary)",
      configured: serverEnv.isGeminiConfigured,
      priority: "P1",
      envKeys: ["GEMINI_API_KEY", "GEMINI_MODEL"],
      mode: serverEnv.isGeminiConfigured ? "live" : "demo",
    },
    {
      id: "neon_ai_gateway",
      label: "Neon AI Gateway",
      module: "DAYSPACE AI (Credits)",
      configured: serverEnv.isNeonAIGatewayConfigured,
      priority: "P1",
      envKeys: ["NEON_AI_GATEWAY_BASE_URL", "NEON_AI_GATEWAY_TOKEN"],
      mode: serverEnv.isNeonAIGatewayConfigured ? "live" : "demo",
    },
    {
      id: "neon_functions",
      label: "Neon Functions",
      module: "Serverless Backend",
      configured: serverEnv.isNeonFunctionsConfigured,
      priority: "P1",
      envKeys: ["NEON_BRANCH_ID", "NEON_FUNCTION_HOST_SUFFIX"],
      mode: serverEnv.isNeonFunctionsConfigured ? "live" : "demo",
    },
    {
      id: "neon_realtime",
      label: "Neon Realtime (Beta)",
      module: "Live SQL Queries",
      configured: serverEnv.isNeonRealtimeConfigured,
      priority: "P1",
      envKeys: ["NEON_REALTIME_URL", "NEON_REALTIME_SECRET", "NEXT_PUBLIC_NEON_REALTIME_URL"],
      mode: serverEnv.isNeonRealtimeConfigured ? "live" : "demo",
    },
    {
      id: "tmdb",
      label: "TMDB",
      module: "Entertainment Lounge",
      configured: serverEnv.isTmdbConfigured,
      priority: "P0",
      envKeys: ["TMDB_READ_ACCESS_TOKEN", "TMDB_API_KEY"],
      mode: serverEnv.isTmdbConfigured ? "live" : "demo",
    },
    {
      id: "openlibrary",
      label: "Open Library",
      module: "Reading Room",
      configured: true,
      priority: "P1",
      envKeys: ["OPEN_LIBRARY_USER_AGENT"],
      mode: "live",
    },
    {
      id: "jamendo",
      label: "Jamendo",
      module: "Music Room",
      configured: serverEnv.isJamendoConfigured,
      priority: "P1",
      envKeys: ["JAMENDO_CLIENT_ID"],
      mode: serverEnv.isJamendoConfigured ? "live" : "demo",
    },
    {
      id: "spotify",
      label: "Spotify",
      module: "Music Room",
      configured: serverEnv.isSpotifyConfigured,
      priority: "P2",
      envKeys: ["SPOTIFY_CLIENT_ID", "SPOTIFY_CLIENT_SECRET"],
      mode: serverEnv.isSpotifyConfigured ? "live" : "demo",
    },
  ];
}
