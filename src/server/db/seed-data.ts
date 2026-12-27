import type { DayspaceSnapshot } from "@/types/dayspace";
import type { SessionUser } from "@/server/auth/session";

/**
 * Clean empty personal workspace factory for newly signed-in users.
 * Zero demo records — every item belongs strictly to the authenticated owner.
 */
export function createEmptySnapshot(user: SessionUser): DayspaceSnapshot {
  return {
    profile: {
      id: user.id,
      displayName: user.displayName,
      handle: user.handle,
      email: user.email,
      bio: "",
      timezone: "Asia/Kolkata",
      isPublicBlog: false,
      dailyFocusTarget: 3,
      preferredAIProvider: "groq",
      weekStartsOn: 1,
      timeFormat: "12h",
    },
    privacy: {
      allowAIJournalRead: false,
      allowAINotesRead: false,
      allowAITasksRead: true,
      allowAIMediaRead: true,
      allowAIPhotosRead: false,
      allowPublicProfile: false,
    },
    projects: [],
    tasks: [],
    events: [],
    habits: [],
    goals: [],
    journal: [],
    blogPosts: [],
    albums: [],
    photos: [],
    watchlist: [],
    books: [],
    tracks: [],
    playlists: [],
    chillActivities: [],
    trips: [],
    savedPlaces: [],
    learningGoals: [],
    recipes: [],
    notifications: [],
    activities: [],
    conversations: [],
  };
}
