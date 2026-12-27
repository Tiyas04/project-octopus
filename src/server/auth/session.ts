import { auth, isNeonAuthConfigured } from "@/lib/auth/server";

/**
 * Auth Session Layer
 * Checks Neon Auth (Managed Better Auth) session first when configured.
 * Falls back cleanly to the local demo workspace owner for anonymous preview
 * browsing so every DAYSPACE world stays immediately interactive.
 */

export interface SessionUser {
  id: string;
  clerkUserId: string;
  displayName: string;
  email: string;
  isDemo: boolean;
}

export const DEMO_USER: SessionUser = {
  id: "user_dayspace_owner",
  clerkUserId: "demo_neon_owner",
  displayName: "Aarav",
  email: "aarav@dayspace.local",
  isDemo: true,
};

export async function getSessionUser(): Promise<SessionUser> {
  if (isNeonAuthConfigured()) {
    try {
      const { data: session } = await auth.getSession();
      if (session?.user?.id) {
        return {
          id: session.user.id,
          clerkUserId: session.user.id,
          displayName: session.user.name || session.user.email?.split("@")[0] || "Member",
          email: session.user.email || DEMO_USER.email,
          isDemo: false,
        };
      }
    } catch {
      // Unauthenticated or outside request cookie context — fall back cleanly
    }
  }
  return DEMO_USER;
}

export function assertOwnership(recordOwnerId: string, sessionUserId: string): boolean {
  return recordOwnerId === sessionUserId;
}
