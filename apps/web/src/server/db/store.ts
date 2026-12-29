import { createEmptySnapshot } from "@/server/db/seed-data";
import { countWords, estimateReadingTime, uid } from "@/lib/utils";
import {
  deleteTaskInPostgres,
  loadSnapshotFromPostgres,
  syncSnapshotToPostgres,
  upsertTaskInPostgres,
} from "@/server/db/pg-sync";
import type { SessionUser } from "@/server/auth/session";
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
  SavedPlaceDTO,
  TaskDTO,
  TripDTO,
  TripItemDTO,
  UserProfileDTO,
  WatchlistItemDTO,
} from "@/types/dayspace";

declare global {
  var __dayspaceUserStores: Map<string, DayspaceSnapshot> | undefined;
}

function getUserMap(): Map<string, DayspaceSnapshot> {
  if (!globalThis.__dayspaceUserStores) {
    globalThis.__dayspaceUserStores = new Map();
  }
  return globalThis.__dayspaceUserStores;
}

export async function ensureUserStore(user: SessionUser): Promise<DayspaceSnapshot> {
  const map = getUserMap();
  const cached = map.get(user.id);
  if (cached) return cached;

  const persisted = await loadSnapshotFromPostgres(user.id);
  if (persisted) {
    // Keep profile identity synchronized with Clerk
    persisted.profile = {
      ...persisted.profile,
      id: user.id,
      displayName: persisted.profile.displayName || user.displayName,
      email: user.email || persisted.profile.email,
    };
    map.set(user.id, persisted);
    return persisted;
  }

  const fresh = createEmptySnapshot(user);
  map.set(user.id, fresh);
  await syncSnapshotToPostgres(user.id, fresh);
  return fresh;
}

function getStore(userId: string): DayspaceSnapshot {
  const existing = getUserMap().get(userId);
  if (existing) return existing;
  // Create a clean empty shell until hydrated
  const shell = createEmptySnapshot({
    id: userId,
    clerkUserId: userId,
    displayName: "You",
    email: "",
    handle: "member",
    isDemo: false,
  });
  getUserMap().set(userId, shell);
  return shell;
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

export async function getSnapshotForUser(user: SessionUser): Promise<DayspaceSnapshot> {
  return ensureUserStore(user);
}

export async function updateProfileRepo(
  user: SessionUser,
  patch: Partial<UserProfileDTO>
): Promise<UserProfileDTO> {
  const s = await ensureUserStore(user);
  s.profile = { ...s.profile, ...patch, id: user.id };
  await syncSnapshotToPostgres(user.id, s);
  return s.profile;
}

export async function updatePrivacyRepo(
  user: SessionUser,
  patch: Partial<PrivacyPermissionDTO>
): Promise<PrivacyPermissionDTO> {
  const s = await ensureUserStore(user);
  s.privacy = { ...s.privacy, ...patch };
  logActivity(s, "ai", "PRIVACY_UPDATED", "Updated AI context & privacy permissions");
  await syncSnapshotToPostgres(user.id, s);
  return s.privacy;
}

export async function createTaskRepo(
  user: SessionUser,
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
): Promise<TaskDTO> {
  const s = await ensureUserStore(user);
  const now = new Date().toISOString();
  const task: TaskDTO = {
    id: uid("task"),
    userId: user.id,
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
  await upsertTaskInPostgres(task);
  await syncSnapshotToPostgres(user.id, s);
  return task;
}

export async function updateTaskRepo(
  user: SessionUser,
  taskId: string,
  patch: Partial<Omit<TaskDTO, "id" | "userId">>
): Promise<TaskDTO | null> {
  const s = await ensureUserStore(user);
  const idx = s.tasks.findIndex((t) => t.id === taskId && t.userId === user.id);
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
  await upsertTaskInPostgres(updated);
  await syncSnapshotToPostgres(user.id, s);
  return updated;
}

export async function deleteTaskRepo(user: SessionUser, taskId: string): Promise<boolean> {
  const s = await ensureUserStore(user);
  const idx = s.tasks.findIndex((t) => t.id === taskId && t.userId === user.id);
  if (idx === -1) return false;
  s.tasks.splice(idx, 1);
  await deleteTaskInPostgres(user.id, taskId);
  await syncSnapshotToPostgres(user.id, s);
  return true;
}

export async function createEventRepo(
  user: SessionUser,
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
): Promise<CalendarEventDTO> {
  const s = await ensureUserStore(user);
  const evt: CalendarEventDTO = {
    id: uid("evt"),
    userId: user.id,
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
  await syncSnapshotToPostgres(user.id, s);
  return evt;
}

export async function deleteEventRepo(user: SessionUser, eventId: string): Promise<boolean> {
  const s = await ensureUserStore(user);
  const idx = s.events.findIndex((e) => e.id === eventId && e.userId === user.id);
  if (idx === -1) return false;
  s.events.splice(idx, 1);
  await syncSnapshotToPostgres(user.id, s);
  return true;
}

export async function createHabitRepo(
  user: SessionUser,
  input: {
    title: string;
    description: string;
    colorHex: string;
    frequency: "DAILY" | "WEEKLY";
    targetCount: number;
  }
): Promise<HabitDTO> {
  const s = await ensureUserStore(user);
  const habit: HabitDTO = {
    id: uid("hab"),
    userId: user.id,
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
  await syncSnapshotToPostgres(user.id, s);
  return habit;
}

export async function toggleHabitCheckInRepo(
  user: SessionUser,
  habitId: string,
  dateStr: string
): Promise<HabitDTO | null> {
  const s = await ensureUserStore(user);
  const habit = s.habits.find((h) => h.id === habitId && h.userId === user.id);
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
  await syncSnapshotToPostgres(user.id, s);
  return habit;
}

export async function createGoalRepo(
  user: SessionUser,
  input: {
    title: string;
    description: string;
    category: string;
    colorHex: string;
    targetDate: string | null;
    milestones: string[];
  }
): Promise<GoalDTO> {
  const s = await ensureUserStore(user);
  const goal: GoalDTO = {
    id: uid("goal"),
    userId: user.id,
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
  await syncSnapshotToPostgres(user.id, s);
  return goal;
}

export async function toggleMilestoneRepo(
  user: SessionUser,
  goalId: string,
  milestoneId: string
): Promise<GoalDTO | null> {
  const s = await ensureUserStore(user);
  const goal = s.goals.find((g) => g.id === goalId && g.userId === user.id);
  if (!goal) return null;
  const m = goal.milestones.find((item) => item.id === milestoneId);
  if (!m) return null;
  m.completed = !m.completed;
  const doneCount = goal.milestones.filter((item) => item.completed).length;
  goal.progressPct = goal.milestones.length
    ? Math.round((doneCount / goal.milestones.length) * 100)
    : 0;
  goal.completed = goal.progressPct === 100;
  await syncSnapshotToPostgres(user.id, s);
  return goal;
}

export async function createJournalRepo(
  user: SessionUser,
  input: {
    title: string;
    content: string;
    mood: string;
    tags: string[];
    entryDate: string;
    isDraft: boolean;
    linkedContext?: string;
  }
): Promise<JournalEntryDTO> {
  const s = await ensureUserStore(user);
  const now = new Date().toISOString();
  const excerpt =
    input.content.length > 120 ? `${input.content.slice(0, 118).trim()}...` : input.content;
  const entry: JournalEntryDTO = {
    id: uid("jrn"),
    userId: user.id,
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
  await syncSnapshotToPostgres(user.id, s);
  return entry;
}

export async function deleteJournalRepo(user: SessionUser, entryId: string): Promise<boolean> {
  const s = await ensureUserStore(user);
  const idx = s.journal.findIndex((j) => j.id === entryId && j.userId === user.id);
  if (idx === -1) return false;
  s.journal.splice(idx, 1);
  await syncSnapshotToPostgres(user.id, s);
  return true;
}

export async function createBlogPostRepo(
  user: SessionUser,
  input: { title: string; content: string; category: string; status: BlogPostDTO["status"] }
): Promise<BlogPostDTO> {
  const s = await ensureUserStore(user);
  const slug = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const post: BlogPostDTO = {
    id: uid("blog"),
    userId: user.id,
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
  await syncSnapshotToPostgres(user.id, s);
  return post;
}

export async function togglePhotoFavoriteRepo(
  user: SessionUser,
  photoId: string
): Promise<MemoryPhotoDTO | null> {
  const s = await ensureUserStore(user);
  const p = s.photos.find((item) => item.id === photoId && item.userId === user.id);
  if (!p) return null;
  p.isFavorite = !p.isFavorite;
  await syncSnapshotToPostgres(user.id, s);
  return p;
}

export async function addPhotoRepo(
  user: SessionUser,
  input: { title: string; caption: string; locationName: string; imageUrl: string; tags: string[] }
): Promise<MemoryPhotoDTO> {
  const s = await ensureUserStore(user);
  const takenAt = new Date().toISOString().slice(0, 10);
  const photo: MemoryPhotoDTO = {
    id: uid("ph"),
    userId: user.id,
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
  await syncSnapshotToPostgres(user.id, s);
  return photo;
}

export async function addOrUpdateWatchlistRepo(
  user: SessionUser,
  item: Omit<WatchlistItemDTO, "id" | "userId" | "updatedAt"> & { id?: string }
): Promise<WatchlistItemDTO> {
  const s = await ensureUserStore(user);
  const now = new Date().toISOString();
  if (item.id) {
    const idx = s.watchlist.findIndex((w) => w.id === item.id && w.userId === user.id);
    if (idx !== -1) {
      s.watchlist[idx] = { ...s.watchlist[idx], ...item, updatedAt: now };
      await syncSnapshotToPostgres(user.id, s);
      return s.watchlist[idx];
    }
  }
  const existing = s.watchlist.find(
    (w) => w.userId === user.id && w.externalId === item.externalId
  );
  if (existing) {
    Object.assign(existing, item, { updatedAt: now });
    await syncSnapshotToPostgres(user.id, s);
    return existing;
  }
  const created: WatchlistItemDTO = {
    ...item,
    id: uid("wm"),
    userId: user.id,
    updatedAt: now,
  };
  s.watchlist.unshift(created);
  logActivity(s, "entertainment", "WATCHLIST_SAVED", `Saved '${created.title}' to Watchlist`);
  await syncSnapshotToPostgres(user.id, s);
  return created;
}

export async function addOrUpdateBookRepo(
  user: SessionUser,
  item: Omit<BookEntryDTO, "id" | "userId" | "updatedAt"> & { id?: string }
): Promise<BookEntryDTO> {
  const s = await ensureUserStore(user);
  const now = new Date().toISOString();
  if (item.id) {
    const idx = s.books.findIndex((b) => b.id === item.id && b.userId === user.id);
    if (idx !== -1) {
      s.books[idx] = { ...s.books[idx], ...item, updatedAt: now };
      await syncSnapshotToPostgres(user.id, s);
      return s.books[idx];
    }
  }
  const created: BookEntryDTO = { ...item, id: uid("bk"), userId: user.id, updatedAt: now };
  s.books.unshift(created);
  logActivity(s, "reading", "BOOK_SAVED", `Added '${created.title}' to bookshelf`);
  await syncSnapshotToPostgres(user.id, s);
  return created;
}

export async function toggleChillSavedRepo(
  user: SessionUser,
  activityId: string
): Promise<ChillActivityDTO | null> {
  const s = await ensureUserStore(user);
  const act = s.chillActivities.find((c) => c.id === activityId);
  if (!act) return null;
  act.saved = !act.saved;
  await syncSnapshotToPostgres(user.id, s);
  return act;
}

export async function addChillActivityRepo(
  user: SessionUser,
  input: Omit<ChillActivityDTO, "id" | "saved">
): Promise<ChillActivityDTO> {
  const s = await ensureUserStore(user);
  const act: ChillActivityDTO = { id: uid("ch"), ...input, saved: true };
  s.chillActivities.unshift(act);
  await syncSnapshotToPostgres(user.id, s);
  return act;
}

export async function addTripRepo(
  user: SessionUser,
  input: { title: string; destination: string; startDate: string; endDate: string; notes: string }
): Promise<TripDTO> {
  const s = await ensureUserStore(user);
  const trip: TripDTO = {
    id: uid("trip"),
    userId: user.id,
    ...input,
    coverUrl: "/artwork/travel-alps.svg",
    items: [],
  };
  s.trips.unshift(trip);
  logActivity(s, "travel", "TRIP_CREATED", `Planned trip '${trip.title}'`);
  await syncSnapshotToPostgres(user.id, s);
  return trip;
}

export async function updateTripRepo(
  user: SessionUser,
  tripId: string,
  patch: Partial<Pick<TripDTO, "title" | "destination" | "startDate" | "endDate" | "notes">>
): Promise<TripDTO | null> {
  const s = await ensureUserStore(user);
  const trip = s.trips.find((t) => t.id === tripId && t.userId === user.id);
  if (!trip) return null;
  if (patch.title !== undefined) trip.title = patch.title;
  if (patch.destination !== undefined) trip.destination = patch.destination;
  if (patch.startDate !== undefined) trip.startDate = patch.startDate;
  if (patch.endDate !== undefined) trip.endDate = patch.endDate;
  if (patch.notes !== undefined) trip.notes = patch.notes;
  logActivity(s, "travel", "TRIP_UPDATED", `Updated trip '${trip.title}'`);
  await syncSnapshotToPostgres(user.id, s);
  return trip;
}

export async function deleteTripRepo(user: SessionUser, tripId: string): Promise<boolean> {
  const s = await ensureUserStore(user);
  const idx = s.trips.findIndex((t) => t.id === tripId && t.userId === user.id);
  if (idx === -1) return false;
  const [removed] = s.trips.splice(idx, 1);
  logActivity(s, "travel", "TRIP_DELETED", `Removed trip '${removed.title}'`);
  await syncSnapshotToPostgres(user.id, s);
  return true;
}

export async function addTripItemRepo(
  user: SessionUser,
  tripId: string,
  input: Omit<TripItemDTO, "id">
): Promise<TripDTO | null> {
  const s = await ensureUserStore(user);
  const trip = s.trips.find((t) => t.id === tripId && t.userId === user.id);
  if (!trip) return null;
  trip.items.push({
    id: uid("ti"),
    dayNumber: Math.max(1, Number(input.dayNumber) || 1),
    title: input.title,
    location: input.location || "",
    notes: input.notes || "",
    ...(typeof input.expense === "number" && !Number.isNaN(input.expense)
      ? { expense: input.expense }
      : {}),
  });
  trip.items.sort((a, b) => a.dayNumber - b.dayNumber);
  logActivity(s, "travel", "TRIP_STOP_ADDED", `Added stop '${input.title}' to '${trip.title}'`);
  await syncSnapshotToPostgres(user.id, s);
  return trip;
}

export async function deleteTripItemRepo(
  user: SessionUser,
  tripId: string,
  itemId: string
): Promise<TripDTO | null> {
  const s = await ensureUserStore(user);
  const trip = s.trips.find((t) => t.id === tripId && t.userId === user.id);
  if (!trip) return null;
  trip.items = trip.items.filter((i) => i.id !== itemId);
  await syncSnapshotToPostgres(user.id, s);
  return trip;
}

export async function addSavedPlaceRepo(
  user: SessionUser,
  input: Omit<SavedPlaceDTO, "id" | "coordinates"> & { coordinates?: { lat: number; lng: number } }
): Promise<SavedPlaceDTO> {
  const s = await ensureUserStore(user);
  const place: SavedPlaceDTO = {
    id: uid("pl"),
    name: input.name,
    country: input.country || "",
    category: input.category || "Landmark",
    visited: Boolean(input.visited),
    notes: input.notes || "",
    coordinates: input.coordinates ?? { lat: 0, lng: 0 },
  };
  s.savedPlaces.unshift(place);
  logActivity(s, "travel", "PLACE_SAVED", `Pinned '${place.name}'`);
  await syncSnapshotToPostgres(user.id, s);
  return place;
}

export async function toggleSavedPlaceRepo(
  user: SessionUser,
  placeId: string
): Promise<SavedPlaceDTO | null> {
  const s = await ensureUserStore(user);
  const place = s.savedPlaces.find((p) => p.id === placeId);
  if (!place) return null;
  place.visited = !place.visited;
  await syncSnapshotToPostgres(user.id, s);
  return place;
}

export async function deleteSavedPlaceRepo(user: SessionUser, placeId: string): Promise<boolean> {
  const s = await ensureUserStore(user);
  const idx = s.savedPlaces.findIndex((p) => p.id === placeId);
  if (idx === -1) return false;
  s.savedPlaces.splice(idx, 1);
  await syncSnapshotToPostgres(user.id, s);
  return true;
}

export async function logLearningMinutesRepo(
  user: SessionUser,
  goalId: string,
  minutes: number
): Promise<LearningGoalDTO | null> {
  const s = await ensureUserStore(user);
  const goal = s.learningGoals.find((g) => g.id === goalId && g.userId === user.id);
  if (!goal) return null;
  goal.loggedHours = Math.round((goal.loggedHours + minutes / 60) * 10) / 10;
  goal.progressPct = Math.min(100, Math.round((goal.loggedHours / goal.targetHours) * 100));
  logActivity(s, "learning", "STUDY_LOGGED", `Studied ${minutes}m on '${goal.title}'`);
  await syncSnapshotToPostgres(user.id, s);
  return goal;
}

export async function addLearningGoalRepo(
  user: SessionUser,
  input: { title: string; topic: string; targetHours: number; notes: string }
): Promise<LearningGoalDTO> {
  const s = await ensureUserStore(user);
  const goal: LearningGoalDTO = {
    id: uid("lg"),
    userId: user.id,
    title: input.title,
    topic: input.topic || "General",
    targetHours: Math.max(1, input.targetHours || 10),
    loggedHours: 0,
    progressPct: 0,
    resources: [],
    notes: input.notes || "",
  };
  s.learningGoals.unshift(goal);
  logActivity(s, "learning", "GOAL_CREATED", `Started learning '${goal.title}'`);
  await syncSnapshotToPostgres(user.id, s);
  return goal;
}

export async function addLearningResourceRepo(
  user: SessionUser,
  goalId: string,
  resource: { title: string; type: string; url: string }
): Promise<LearningGoalDTO | null> {
  const s = await ensureUserStore(user);
  const goal = s.learningGoals.find((g) => g.id === goalId && g.userId === user.id);
  if (!goal) return null;
  goal.resources.push(resource);
  await syncSnapshotToPostgres(user.id, s);
  return goal;
}

export async function deleteLearningGoalRepo(
  user: SessionUser,
  goalId: string
): Promise<boolean> {
  const s = await ensureUserStore(user);
  const idx = s.learningGoals.findIndex((g) => g.id === goalId && g.userId === user.id);
  if (idx === -1) return false;
  s.learningGoals.splice(idx, 1);
  await syncSnapshotToPostgres(user.id, s);
  return true;
}

export async function addRecipeRepo(
  user: SessionUser,
  input: Omit<RecipeDTO, "id">
): Promise<RecipeDTO> {
  const s = await ensureUserStore(user);
  const existing = s.recipes.find(
    (r) => r.title.toLowerCase() === input.title.toLowerCase()
  );
  if (existing) {
    existing.saved = true;
    await syncSnapshotToPostgres(user.id, s);
    return existing;
  }
  const rec: RecipeDTO = {
    id: uid("rec"),
    ...input,
  };
  s.recipes.unshift(rec);
  logActivity(s, "food", "RECIPE_SAVED", `Saved recipe '${rec.title}'`);
  await syncSnapshotToPostgres(user.id, s);
  return rec;
}

export async function updateRecipeRepo(
  user: SessionUser,
  recipeId: string,
  patch: Partial<Omit<RecipeDTO, "id">>
): Promise<RecipeDTO | null> {
  const s = await ensureUserStore(user);
  const rec = s.recipes.find((r) => r.id === recipeId);
  if (!rec) return null;
  Object.assign(rec, patch);
  logActivity(s, "food", "RECIPE_UPDATED", `Updated recipe '${rec.title}'`);
  await syncSnapshotToPostgres(user.id, s);
  return rec;
}

export async function deleteRecipeRepo(
  user: SessionUser,
  recipeId: string
): Promise<boolean> {
  const s = await ensureUserStore(user);
  const idx = s.recipes.findIndex((r) => r.id === recipeId);
  if (idx === -1) return false;
  s.recipes.splice(idx, 1);
  await syncSnapshotToPostgres(user.id, s);
  return true;
}

export async function toggleRecipeSavedRepo(
  user: SessionUser,
  recipeId: string
): Promise<RecipeDTO | null> {
  const s = await ensureUserStore(user);
  const rec = s.recipes.find((r) => r.id === recipeId);
  if (!rec) return null;
  rec.saved = !rec.saved;
  await syncSnapshotToPostgres(user.id, s);
  return rec;
}

export async function markAllNotificationsReadRepo(user: SessionUser): Promise<void> {
  const s = await ensureUserStore(user);
  s.notifications.forEach((n) => {
    n.read = true;
  });
  await syncSnapshotToPostgres(user.id, s);
}

export async function getOrCreateConversationRepo(
  user: SessionUser,
  conversationId?: string,
  provider: "groq" | "gemini" = "groq"
): Promise<AIConversationDTO> {
  const s = await ensureUserStore(user);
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
  await syncSnapshotToPostgres(user.id, s);
  return conv;
}

export async function saveConversationRepo(user: SessionUser): Promise<void> {
  const s = getStore(user.id);
  await syncSnapshotToPostgres(user.id, s);
}

export async function decideAIActionRepo(
  user: SessionUser,
  actionId: string,
  decision: "confirm" | "reject"
): Promise<AIActionProposalDTO | null> {
  const s = await ensureUserStore(user);
  for (const conv of s.conversations) {
    for (const msg of conv.messages) {
      const proposal = msg.proposals?.find((p) => p.id === actionId);
      if (!proposal) continue;
      if (proposal.status !== "PENDING") return proposal;
      if (decision === "reject") {
        proposal.status = "REJECTED";
        await syncSnapshotToPostgres(user.id, s);
        return proposal;
      }
      proposal.status = "CONFIRMED";
      if (proposal.actionType === "CREATE_TASK") {
        await createTaskRepo(user, {
          title: String(proposal.payload.title ?? "New task"),
          priority: (proposal.payload.priority as TaskDTO["priority"]) ?? "MEDIUM",
          category: String(proposal.payload.category ?? "Personal"),
          dueDate: (proposal.payload.dueDate as string | null) ?? null,
        });
      } else if (proposal.actionType === "CREATE_EVENT") {
        await createEventRepo(user, {
          title: String(proposal.payload.title ?? "Focus block"),
          category: String(proposal.payload.category ?? "Focus"),
          colorHex: String(proposal.payload.colorHex ?? "#0F766E"),
          isAllDay: false,
          calendarDate: String(proposal.payload.calendarDate ?? new Date().toISOString().slice(0, 10)),
          startTime: String(proposal.payload.startTime ?? "15:00"),
          endTime: String(proposal.payload.endTime ?? "16:00"),
        });
      } else if (proposal.actionType === "CREATE_HABIT") {
        await createHabitRepo(user, {
          title: String(proposal.payload.title ?? "Daily habit"),
          description: String(proposal.payload.description ?? ""),
          colorHex: "#10B981",
          frequency: "DAILY",
          targetCount: 1,
        });
      }
      await syncSnapshotToPostgres(user.id, s);
      return proposal;
    }
  }
  return null;
}

export function getCachedTracks(userId: string) {
  return getStore(userId).tracks;
}
