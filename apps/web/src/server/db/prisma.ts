import { serverEnv } from "@/server/env";

/**
 * Prisma Database Adapter Boundary
 * Schema lives at `prisma/schema.prisma`.
 * When `DATABASE_URL` is configured and `@prisma/client` is generated, this
 * module provides the singleton client. Otherwise routes gracefully use the
 * local DAYSPACE repository fallback so the app works immediately out of the box.
 */

export function isDatabaseReady(): boolean {
  return serverEnv.isDatabaseConfigured;
}
