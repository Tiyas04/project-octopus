import { createNeonAuth } from "@neon/auth/next/server";

/**
 * Neon Auth (Managed Better Auth) server instance.
 * Routes are mounted at `src/app/api/auth/[...path]/route.ts`.
 */
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL ?? "https://placeholder.neonauth.local/auth",
  cookies: {
    secret:
      process.env.NEON_AUTH_COOKIE_SECRET ??
      "dayspace-build-placeholder-secret-change-in-env-local",
  },
});

export function isNeonAuthConfigured(): boolean {
  return Boolean(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET);
}
