import { createSeedSnapshot } from "@/server/db/seed-data";
import { countWords, estimateReadingTime, uid } from "@/lib/utils";
import {
  deleteTaskInPostgres,
  syncSnapshotToPostgres,
  upsertTaskInPostgres,
} from "@/server/db/pg-sync";
import { DEMO_USER } from "@/server/auth/session";
import type {
  AIActionProposalDTO,
  AIConversationDTO,
  BlogPostDTO,
  BookEntryDTO,
  CalendarEventDTO,
  ChillActivityDTO,
  DayspaceSnapshot,
  GoalDTO,
  HabitDTO,
  JournalEntryDTO,
  LearningGoalDTO,
  MemoryPhotoDTO,
  PrivacyPermissionDTO,
  RecipeDTO,
  TaskDTO,
  TripDTO,
  UserProfileDTO,
  WatchlistItemDTO,
} from "@/types/dayspace";

declare global {
  var __dayspaceStore: DayspaceSnapshot | undefined;
}

export function getStore(): DayspaceSnapshot {
  if (!globalThis.__dayspaceStore) {
    globalThis.__dayspaceStore = createSeedSnapshot();
  }
  return globalThis.__dayspaceStore;
}

function logActivity(
  store: DayspaceSnapshot,
  module: DayspaceSnapshot["activities"][number]["module"],
  action: string,
  summary: string
) {
  store.activities.unshift({
    id: uid("act"),
    module,
    action,
    summary,
    occurredAt: new Date().toISOString(),
  });
  if (store.activities.length > 60) {
    store.activities = store.activities.slice(0, 60);
  }
}

export function getSnapshotForUser(userId: string): DayspaceSnapshot {
  const s = getStore();
  const effectiveId = s.tasks.some((t) => t.userId === userId) ? userId : DEMO_USER.id;
  return {
    ...s,
    tasks: s.tasks.filter((t) => t.userId === effectiveId),
    projects: s.projects.filter((p) => p.userId === effectiveId),
    events: s.events.filter((e) => e.userId === effectiveId),
    habits: s.habits.filter((h) => h.userId === effectiveId),
    goals: s.goals.filter((g) => g.userId === effectiveId),
    journal: s.journal.filter((j) => j.userId === effectiveId),
    blogPosts: s.blogPosts.filter((b) => b.userId === effectiveId),
    albums: s.albums.filter((a) => a.userId === effectiveId),
    photos: s.photos.filter((p) => p.userId === effectiveId),
    watchlist: s.watchlist.filter((w) => w.userId === effectiveId),
    books: s.books.filter((b) => b.userId === effectiveId),
    playlists: s.playlists.filter((p) => p.userId === effectiveId),
    trips: s.trips.filter((t) => t.userId === effectiveId),
    learningGoals: s.learningGoals.filter((l) => l.userId === effectiveId),
  };
}

export function setHydratedSnapshot(snapshot: DayspaceSnapshot): void {
  globalThis.__dayspaceStore = snapshot;
}

export function updateProfileRepo(patch: Partial<UserProfileDTO>): UserProfileDTO {
  const s = getStore();
  s.profile = { ...s.profile, ...patch };
  return s.profile;
}

export function updatePrivacyRepo(patch: Partial<PrivacyPermissionDTO>): PrivacyPermissionDTO {
  const s = getStore();
  s.privacy = { ...s.privacy, ...patch };
  logActivity(s, "ai", "PRIVACY_UPDATED", "Updated AI context & privacy permissions");
  return s.privacy;
}

export function createTaskRepo(
  userId: string,
  input: {
    title: string;
    description?: string;
    projectId?: string | null;
    status?: TaskDTO["status"];
    priority?: TaskDTO["priority"];
    category?: string;
    labels?: string[];
    dueDate?: string | null;
    subtasks?: string[];
  }
): TaskDTO {
  const s = getStore();
  const now = new Date().toISOString();
  const task: TaskDTO = {
    id: uid("task"),
    userId,
    projectId: input.projectId ?? null,
    title: input.title,
    description: input.description,
    status: input.status ?? "TODO",
    priority: input.priority ?? "MEDIUM",
    category: input.category ?? "Personal",
    labels: input.labels ?? [],
    dueDate: input.dueDate ?? null,
    subtasks: (input.subtasks ?? []).map((title) => ({
      id: uid("st"),
      title,
      completed: false,
    })),
    completedAt: input.status === "COMPLETED" ? now : null,
    createdAt: now,
    updatedAt: now,
  };
  s.tasks.unshift(task);
  logActivity(s, "tasks", "TASK_CREATED", `Added task '${task.title}'`);
  void upsertTaskInPostgres(task);
  void syncSnapshotToPostgres(DEMO_USER.id, s);
  return task;
}

export function updateTaskRepo(
  userId: string,
  taskId: string,
  patch: Partial<Omit<TaskDTO, "id" | "userId">>
): TaskDTO | null {
  const s = getStore();
  const idx = s.tasks.findIndex((t) => t.id === taskId && t.userId === userId);
  if (idx === -1) return null;
  const prev = s.tasks[idx];
  const nextStatus = patch.status ?? prev.status;
  const updated: TaskDTO = {
    ...prev,
    ...patch,
    completedAt:
      nextStatus === "COMPLETED"
        ? prev.completedAt ?? new Date().toISOString()
        : patch.status
          ? null
          : prev.completedAt,
    updatedAt: new Date().toISOString(),
  };
  s.tasks[idx] = updated;
  if (prev.status !== "COMPLETED" && nextStatus === "COMPLETED") {
    logActivity(s, "tasks", "TASK_COMPLETED", `Completed '${updated.title}'`);
  }
  void upsertTaskInPostgres(updated);
  void syncSnapshotToPostgres(DEMO_USER.id, s);
  return updated;
}

export function deleteTaskRepo(userId: string, taskId: string): boolean {
  const s = getStore();
  const idx = s.tasks.findIndex((t) => t.id === taskId && t.userId === userId);
  if (idx === -1) return false;
  s.tasks.splice(idx, 1);
  void deleteTaskInPostgres(userId, taskId);
  void syncSnapshotToPostgres(DEMO_USER.id, s);
  return true;
}

export function createEventRepo(
  userId: string,
  input: {
    title: string;
    description?: string;
    location?: string;
    category: string;
    colorHex: string;
    isAllDay: boolean;
    calendarDate: string;
    startTime: string;
    endTime: string;
  }
): CalendarEventDTO {
  const s = getStore();
  const evt: CalendarEventDTO = {
    id: uid("evt"),
    userId,
    title: input.title,
    description: input.description,
    location: input.location,
    category: input.category,
    colorHex: input.colorHex,
    isAllDay: input.isAllDay,
    calendarDate: input.calendarDate,
    startAt: `${input.calendarDate}T${input.startTime}:00+05:30`,
    endAt: `${input.calendarDate}T${input.endTime}:00+05:30`,
  };
  s.events.push(evt);
  logActivity(s, "planner", "EVENT_CREATED", `Scheduled '${evt.title}'`);
  return evt;
}

export function deleteEventRepo(userId: string, eventId: string): boolean {
  const s = getStore();
  const idx = s.events.findIndex((e) => e.id === eventId && e.userId === userId);
  if (idx === -1) return false;
  s.events.splice(idx, 1);
  return true;
}

export function createHabitRepo(
  userId: string,
  input: {
    title: string;
    description: string;
    colorHex: string;
    frequency: "DAILY" | "WEEKLY";
    targetCount: number;
  }
): HabitDTO {
  const s = getStore();
  const habit: HabitDTO = {
    id: uid("hab"),
    userId,
    title: input.title,
    description: input.description,
    colorHex: input.colorHex,
    icon: "sparkles",
    frequency: input.frequency,
    targetCount: input.targetCount,
    completedDates: [],
    streak: 0,
    createdAt: new Date().toISOString(),
  };
  s.habits.push(habit);
  logActivity(s, "growth", "HABIT_CREATED", `Created habit '${habit.title}'`);
  return habit;
}

export function toggleHabitCheckInRepo(
  userId: string,
  habitId: string,
  dateStr: string
): HabitDTO | null {
  const s = getStore();
  const habit = s.habits.find((h) => h.id === habitId && h.userId === userId);
  if (!habit) return null;
  const exists = habit.completedDates.includes(dateStr);
  if (exists) {
    habit.completedDates = habit.completedDates.filter((d) => d !== dateStr);
    habit.streak = Math.max(0, habit.streak - 1);
  } else {
    habit.completedDates.push(dateStr);
    habit.streak += 1;
    logActivity(s, "growth", "HABIT_CHECKIN", `Checked in '${habit.title}'`);
  }
  return habit;
}

export function createGoalRepo(
  userId: string,
  input: {
    title: string;
    description: string;
    category: string;
    colorHex: string;
    targetDate: string | null;
    milestones: string[];
  }
): GoalDTO {
  const s = getStore();
  const goal: GoalDTO = {
    id: uid("goal"),
    userId,
    title: input.title,
    description: input.description,
    category: input.category,
    colorHex: input.colorHex,
    targetDate: input.targetDate,
    milestones: input.milestones.map((title) => ({
      id: uid("gm"),
      title,
      completed: false,
    })),
    progressPct: 0,
    completed: false,
  };
  s.goals.unshift(goal);
  logActivity(s, "growth", "GOAL_CREATED", `Set goal '${goal.title}'`);
  return goal;
}

export function toggleMilestoneRepo(
  userId: string,
  goalId: string,
  milestoneId: string
): GoalDTO | null {
  const s = getStore();
  const goal = s.goals.find((g) => g.id === goalId && g.userId === userId);
  if (!goal) return null;
  const m = goal.milestones.find((item) => item.id === milestoneId);
  if (!m) return null;
  m.completed = !m.completed;
  const doneCount = goal.milestones.filter((item) => item.completed).length;
  goal.progressPct = goal.milestones.length
    ? Math.round((doneCount / goal.milestones.length) * 100)
    : 0;
  goal.completed = goal.progressPct === 100;
  return goal;
}

export function createJournalRepo(
  userId: string,
  input: {
    title: string;
    content: string;
    mood: string;
    tags: string[];
    entryDate: string;
    isDraft: boolean;
    linkedContext?: string;
  }
): JournalEntryDTO {
  const s = getStore();
  const now = new Date().toISOString();
  const excerpt =
    input.content.length > 120 ? `${input.content.slice(0, 118).trim()}...` : input.content;
  const entry: JournalEntryDTO = {
    id: uid("jrn"),
    userId,
    title: input.title,
    content: input.content,
    excerpt,
    mood: input.mood,
    tags: input.tags,
    entryDate: input.entryDate,
    isDraft: input.isDraft,
    wordCount: countWords(input.content),
    linkedContext: input.linkedContext,
    createdAt: now,
    updatedAt: now,
  };
  s.journal.unshift(entry);
  logActivity(s, "journal", "ENTRY_SAVED", `Wrote journal entry '${entry.title}'`);
  return entry;
}

export function deleteJournalRepo(userId: string, entryId: string): boolean {
  const s = getStore();
  const idx = s.journal.findIndex((j) => j.id === entryId && j.userId === userId);
  if (idx === -1) return false;
  s.journal.splice(idx, 1);
  return true;
}

export function createBlogPostRepo(
  userId: string,
  input: { title: string; content: string; category: string; status: BlogPostDTO["status"] }
): BlogPostDTO {
  const s = getStore();
  const slug = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const post: BlogPostDTO = {
    id: uid("blog"),
    userId,
    slug: `${slug}-${Date.now().toString(36).slice(-4)}`,
    title: input.title,
    excerpt: input.content.slice(0, 140),
    content: input.content,
    category: input.category,
    tags: [],
    coverUrl: "/artwork/home-horizon.svg",
    readingTime: estimateReadingTime(input.content),
    status: input.status,
    publishedAt: input.status === "PUBLISHED" ? new Date().toISOString() : null,
  };
  s.blogPosts.unshift(post);
  return post;
}

export function togglePhotoFavoriteRepo(userId: string, photoId: string): MemoryPhotoDTO | null {
  const s = getStore();
  const p = s.photos.find((item) => item.id === photoId && item.userId === userId);
  if (!p) return null;
  p.isFavorite = !p.isFavorite;
  return p;
}

export function addPhotoRepo(
  userId: string,
  input: { title: string; caption: string; locationName: string; imageUrl: string; tags: string[] }
): MemoryPhotoDTO {
  const s = getStore();
  const takenAt = new Date().toISOString().slice(0, 10);
  const photo: MemoryPhotoDTO = {
    id: uid("ph"),
    userId,
    albumId: null,
    title: input.title,
    caption: input.caption,
    locationName: input.locationName,
    takenAt,
    year: Number(takenAt.slice(0, 4)),
    imageUrl: input.imageUrl,
    isFavorite: false,
    tags: input.tags,
    palette: "#64748B",
  };
  s.photos.unshift(photo);
  logActivity(s, "memories", "PHOTO_ADDED", `Added memory '${photo.title}'`);
  return photo;
}

export function addOrUpdateWatchlistRepo(
  userId: string,
  item: Omit<WatchlistItemDTO, "id" | "userId" | "updatedAt"> & { id?: string }
): WatchlistItemDTO {
  const s = getStore();
  const now = new Date().toISOString();
  if (item.id) {
    const idx = s.watchlist.findIndex((w) => w.id === item.id && w.userId === userId);
    if (idx !== -1) {
      s.watchlist[idx] = { ...s.watchlist[idx], ...item, updatedAt: now };
      return s.watchlist[idx];
    }
  }
  const existing = s.watchlist.find(
    (w) => w.userId === userId && w.externalId === item.externalId
  );
  if (existing) {
    Object.assign(existing, item, { updatedAt: now });
    return existing;
  }
  const created: WatchlistItemDTO = {
    ...item,
    id: uid("wm"),
    userId,
    updatedAt: now,
  };
  s.watchlist.unshift(created);
  logActivity(s, "entertainment", "WATCHLIST_SAVED", `Saved '${created.title}' to Watchlist`);
  return created;
}

export function addOrUpdateBookRepo(
  userId: string,
  item: Omit<BookEntryDTO, "id" | "userId" | "updatedAt"> & { id?: string }
): BookEntryDTO {
  const s = getStore();
  const now = new Date().toISOString();
  if (item.id) {
    const idx = s.books.findIndex((b) => b.id === item.id && b.userId === userId);
    if (idx !== -1) {
      s.books[idx] = { ...s.books[idx], ...item, updatedAt: now };
      return s.books[idx];
    }
  }
  const created: BookEntryDTO = { ...item, id: uid("bk"), userId, updatedAt: now };
  s.books.unshift(created);
  logActivity(s, "reading", "BOOK_SAVED", `Added '${created.title}' to bookshelf`);
  return created;
}

export function toggleChillSavedRepo(activityId: string): ChillActivityDTO | null {
  const s = getStore();
  const act = s.chillActivities.find((c) => c.id === activityId);
  if (!act) return null;
  act.saved = !act.saved;
  return act;
}

export function addTripRepo(
  userId: string,
  input: { title: string; destination: string; startDate: string; endDate: string; notes: string }
): TripDTO {
  const s = getStore();
  const trip: TripDTO = {
    id: uid("trip"),
    userId,
    ...input,
    coverUrl: "/artwork/travel-alps.svg",
    items: [],
  };
  s.trips.unshift(trip);
  logActivity(s, "travel", "TRIP_CREATED", `Planned trip '${trip.title}'`);
  return trip;
}

export function logLearningMinutesRepo(
  userId: string,
  goalId: string,
  minutes: number
): LearningGoalDTO | null {
  const s = getStore();
  const goal = s.learningGoals.find((g) => g.id === goalId && g.userId === userId);
  if (!goal) return null;
  goal.loggedHours = Math.round((goal.loggedHours + minutes / 60) * 10) / 10;
  goal.progressPct = Math.min(100, Math.round((goal.loggedHours / goal.targetHours) * 100));
  logActivity(s, "learning", "STUDY_LOGGED", `Studied ${minutes}m on '${goal.title}'`);
  return goal;
}

export function toggleRecipeSavedRepo(recipeId: string): RecipeDTO | null {
  const s = getStore();
  const rec = s.recipes.find((r) => r.id === recipeId);
  if (!rec) return null;
  rec.saved = !rec.saved;
  return rec;
}

export function markAllNotificationsReadRepo(): void {
  const s = getStore();
  s.notifications.forEach((n) => {
    n.read = true;
  });
}

export function getOrCreateConversationRepo(
  conversationId?: string,
  provider: "groq" | "gemini" = "groq"
): AIConversationDTO {
  const s = getStore();
  if (conversationId) {
    const existing = s.conversations.find((c) => c.id === conversationId);
    if (existing) return existing;
  }
  const conv: AIConversationDTO = {
    id: uid("conv"),
    title: "New DAYSPACE session",
    provider,
    messages: [],
    updatedAt: new Date().toISOString(),
  };
  s.conversations.unshift(conv);
  return conv;
}

export function decideAIActionRepo(
  userId: string,
  actionId: string,
  decision: "confirm" | "reject"
): AIActionProposalDTO | null {
  const s = getStore();
  for (const conv of s.conversations) {
    for (const msg of conv.messages) {
      const proposal = msg.proposals?.find((p) => p.id === actionId);
      if (!proposal) continue;
      if (proposal.status !== "PENDING") return proposal;
      if (decision === "reject") {
        proposal.status = "REJECTED";
        return proposal;
      }
      // Execute safely via domain repository services
      proposal.status = "CONFIRMED";
      if (proposal.actionType === "CREATE_TASK") {
        createTaskRepo(userId, {
          title: String(proposal.payload.title ?? "New task"),
          priority: (proposal.payload.priority as TaskDTO["priority"]) ?? "MEDIUM",
          category: String(proposal.payload.category ?? "Personal"),
          dueDate: (proposal.payload.dueDate as string | null) ?? null,
        });
      } else if (proposal.actionType === "CREATE_EVENT") {
        createEventRepo(userId, {
          title: String(proposal.payload.title ?? "Focus block"),
          category: String(proposal.payload.category ?? "Focus"),
          colorHex: String(proposal.payload.colorHex ?? "#0F766E"),
          isAllDay: false,
          calendarDate: String(proposal.payload.calendarDate ?? new Date().toISOString().slice(0, 10)),
          startTime: String(proposal.payload.startTime ?? "15:00"),
          endTime: String(proposal.payload.endTime ?? "16:00"),
        });
      } else if (proposal.actionType === "CREATE_HABIT") {
        createHabitRepo(userId, {
          title: String(proposal.payload.title ?? "Daily habit"),
          description: String(proposal.payload.description ?? ""),
          colorHex: "#10B981",
          frequency: "DAILY",
          targetCount: 1,
        });
      }
      return proposal;
    }
  }
  return null;
}
