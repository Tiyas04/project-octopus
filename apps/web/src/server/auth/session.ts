import { auth, currentUser } from "@clerk/nextjs/server";

/**
 * Production Auth Session Layer (Clerk)
 * No demo user fallback — every protected endpoint and server load requires
 * a verified Clerk user session.
 */

export interface SessionUser {
  id: string;
  clerkUserId: string;
  displayName: string;
  email: string;
  handle: string;
  isDemo: false;
}

export async function getSessionUser(): Promise<SessionUser> {
  const { userId } = await auth();
  if (!userId) {
    throw new UnauthorizedError("Authentication required");
  }
  const user = await currentUser();
  const primaryEmail =
    user?.emailAddresses?.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    "";
  const displayName =
    user?.fullName?.trim() ||
    user?.firstName?.trim() ||
    user?.username?.trim() ||
    (primaryEmail ? primaryEmail.split("@")[0] : "You");
  const handle =
    user?.username?.trim() ||
    (primaryEmail ? primaryEmail.split("@")[0].replace(/[^a-zA-Z0-9_-]/g, "") : "member");

  return {
    id: userId,
    clerkUserId: userId,
    displayName,
    email: primaryEmail,
    handle,
    isDemo: false,
  };
}

export class UnauthorizedError extends Error {
  status = 401;
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export function assertOwnership(recordOwnerId: string, sessionUserId: string): boolean {
  return recordOwnerId === sessionUserId;
}
