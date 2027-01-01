import type {
  AIMessageDTO,
  BookEntryDTO,
  CalendarEventDTO,
  ChillActivityDTO,
  DayspaceSnapshot,
  GoalDTO,
  HabitDTO,
  JournalEntryDTO,
  LearningGoalDTO,
  MemoryPhotoDTO,
  MusicTrackDTO,
  Priority,
  PrivacyPermissionDTO,
  RecipeDTO,
  SavedPlaceDTO,
  SubtaskDTO,
  TaskDTO,
  TaskStatus,
  TripDTO,
  TripItemDTO,
  WatchlistItemDTO,
} from "./types";

export interface DayspaceClientConfig {
  baseUrl: string;
  getToken?: () => Promise<string | null>;
}

export interface ProviderStatusDTO {
  id: string;
  label: string;
  module: string;
  configured: boolean;
  priority: string;
  envKeys: string[];
  mode: "live" | "demo";
}

export interface SnapshotResponse {
  user: {
    id: string;
    displayName: string;
    email: string;
    handle: string;
  };
  providers: ProviderStatusDTO[];
  snapshot: DayspaceSnapshot;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  status?: TaskStatus;
  category?: string;
  dueDate?: string | null;
  projectId?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  status?: TaskStatus;
  priority?: Priority;
  subtasks?: SubtaskDTO[];
  dueDate?: string | null;
}

export interface CreateEventInput {
  title: string;
  calendarDate: string;
  startTime: string;
  endTime: string;
  location?: string;
  category?: string;
  colorHex?: string;
  isAllDay?: boolean;
}

export interface CreateHabitInput {
  title: string;
  description?: string;
  colorHex?: string;
  frequency?: "DAILY" | "WEEKLY";
  targetCount?: number;
}

export interface CreateGoalInput {
  title: string;
  description?: string;
  category?: string;
  colorHex?: string;
  milestones?: string[];
}

export interface SaveJournalInput {
  title: string;
  content: string;
  mood: string;
  tags?: string[];
  entryDate: string;
  isDraft: boolean;
}

export interface TripInput {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  notes: string;
}

export interface EntertainmentSearchHit {
  provider: "tmdb" | "local";
  externalId: string;
  type: "MOVIE" | "SERIES";
  title: string;
  overview: string;
  releaseYear: number;
  genres: string[];
  ratingAvg: number;
  posterUrl: string;
  backdropAccent: string;
}

export interface BookSearchHit {
  provider: "openlibrary" | "local";
  externalId: string;
  title: string;
  authors: string[];
  publishYear: number;
  pageCount: number;
  coverUrl?: string;
  coverAccent: string;
}

export class DayspaceApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "DayspaceApiError";
  }
}

export function createDayspaceClient(config: DayspaceClientConfig) {
  const cleanBase = config.baseUrl.replace(/\/+$/, "");

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const token = config.getToken ? await config.getToken() : null;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init?.headers as Record<string, string> | undefined),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${cleanBase}${path}`, {
      ...init,
      headers,
    });

    if (!res.ok) {
      let detail = `Request failed (${res.status})`;
      try {
        const errBody = (await res.json()) as { error?: string; message?: string };
        detail = errBody.error || errBody.message || detail;
      } catch {
        // non-JSON error body
      }
      throw new DayspaceApiError(res.status, detail);
    }

    if (res.status === 204) {
      return undefined as T;
    }
    return (await res.json()) as T;
  }

  return {
    getSnapshot: () => request<SnapshotResponse>("/api/v1/snapshot"),

    // Tasks
    createTask: (input: CreateTaskInput) =>
      request<TaskDTO>("/api/v1/tasks", { method: "POST", body: JSON.stringify(input) }),
    updateTask: (taskId: string, input: UpdateTaskInput) =>
      request<TaskDTO>(`/api/v1/tasks/${encodeURIComponent(taskId)}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    deleteTask: (taskId: string) =>
      request<{ ok: boolean }>(`/api/v1/tasks/${encodeURIComponent(taskId)}`, {
        method: "DELETE",
      }),

    // Planner
    createEvent: (input: CreateEventInput) =>
      request<CalendarEventDTO>("/api/v1/calendar/events", {
        method: "POST",
        body: JSON.stringify({
          isAllDay: false,
          category: "Focus",
          colorHex: "#3A7AFE",
          ...input,
        }),
      }),
    deleteEvent: (eventId: string) =>
      request<{ ok: boolean }>(`/api/v1/calendar/events/${encodeURIComponent(eventId)}`, {
        method: "DELETE",
      }),

    // Growth
    createHabit: (input: CreateHabitInput) =>
      request<HabitDTO>("/api/v1/habits", {
        method: "POST",
        body: JSON.stringify({
          description: "Daily ritual",
          colorHex: "#4E7A45",
          frequency: "DAILY",
          targetCount: 1,
          ...input,
        }),
      }),
    toggleHabitCheckIn: (habitId: string, date: string) =>
      request<HabitDTO>(`/api/v1/habits/${encodeURIComponent(habitId)}/check-ins`, {
        method: "POST",
        body: JSON.stringify({ date }),
      }),
    createGoal: (input: CreateGoalInput) =>
      request<GoalDTO>("/api/v1/goals", {
        method: "POST",
        body: JSON.stringify({
          description: "Tracked milestone goal",
          category: "Personal",
          colorHex: "#FF4F17",
          milestones: ["First step", "Midpoint", "Complete"],
          ...input,
        }),
      }),
    toggleGoalMilestone: (goalId: string, milestoneId: string) =>
      request<GoalDTO>(`/api/v1/goals/${encodeURIComponent(goalId)}`, {
        method: "PATCH",
        body: JSON.stringify({ milestoneId }),
      }),

    // Journal
    saveJournalEntry: (input: SaveJournalInput) =>
      request<JournalEntryDTO>("/api/v1/journal", {
        method: "POST",
        body: JSON.stringify({ tags: [], ...input }),
      }),
    deleteJournalEntry: (entryId: string) =>
      request<{ ok: boolean }>(`/api/v1/journal/${encodeURIComponent(entryId)}`, {
        method: "DELETE",
      }),

    // Travel (GPS-11)
    createTrip: (trip: TripInput) =>
      request<{ trip: TripDTO }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "trip_create", trip }),
      }),
    updateTrip: (id: string, tripPatch: Partial<TripInput>) =>
      request<{ trip: TripDTO | null }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "trip_update", id, tripPatch }),
      }),
    deleteTrip: (id: string) =>
      request<{ ok: boolean }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "trip_delete", id }),
      }),
    addTripStop: (id: string, tripItem: Omit<TripItemDTO, "id">) =>
      request<{ trip: TripDTO | null }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "trip_add_item", id, tripItem }),
      }),
    deleteTripStop: (id: string, itemId: string) =>
      request<{ trip: TripDTO | null }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "trip_delete_item", id, itemId }),
      }),
    createPlace: (place: { name: string; country: string; category: string; notes: string; visited?: boolean }) =>
      request<{ place: SavedPlaceDTO }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "place_create", place }),
      }),
    togglePlace: (id: string) =>
      request<{ place: SavedPlaceDTO | null }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "place_toggle", id }),
      }),
    deletePlace: (id: string) =>
      request<{ ok: boolean }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "place_delete", id }),
      }),

    // Food (KTC-13)
    searchFood: (q: string) =>
      request<{ results: RecipeDTO[] }>(`/api/v1/food/search?q=${encodeURIComponent(q)}`),
    createRecipe: (recipe: Omit<RecipeDTO, "id">) =>
      request<{ item: RecipeDTO }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "recipe_create", recipe }),
      }),
    updateRecipe: (id: string, recipePatch: Partial<Omit<RecipeDTO, "id">>) =>
      request<{ item: RecipeDTO | null }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "recipe_update", id, recipePatch }),
      }),
    toggleRecipe: (id: string) =>
      request<{ item: RecipeDTO | null }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "recipe_toggle", id }),
      }),
    deleteRecipe: (id: string) =>
      request<{ ok: boolean }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "recipe_delete", id }),
      }),

    // Learning (LAB-12)
    createLearningGoal: (learning: { title: string; topic: string; targetHours: number; notes: string }) =>
      request<{ item: LearningGoalDTO }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "learning_create", learning }),
      }),
    logLearningMinutes: (id: string, minutes: number) =>
      request<{ item: LearningGoalDTO | null }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "learning_log", id, minutes }),
      }),
    deleteLearningGoal: (id: string) =>
      request<{ ok: boolean }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "learning_delete", id }),
      }),

    // Chill (RDO-10)
    createChillActivity: (chill: Omit<ChillActivityDTO, "id" | "saved">) =>
      request<{ item: ChillActivityDTO }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "chill_create", chill }),
      }),
    toggleChillSaved: (id: string) =>
      request<{ item: ChillActivityDTO | null }>("/api/v1/extended", {
        method: "POST",
        body: JSON.stringify({ kind: "chill_toggle", id }),
      }),

    // AI Terminal (CMD-14)
    sendAIMessage: (input: { conversationId?: string; message: string; provider: "groq" | "gemini" }) =>
      request<{ message?: AIMessageDTO }>("/api/v1/ai/messages", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    decideAIAction: (actionId: string, decision: "confirm" | "reject") =>
      request<{ ok?: boolean }>(`/api/v1/ai/actions/${encodeURIComponent(actionId)}/${decision}`, {
        method: "POST",
      }),

    // Memories (FLM-06)
    createMemory: (input: { title: string; caption?: string; locationName?: string; imageUrl?: string; tags?: string[] }) =>
      request<{ photo: MemoryPhotoDTO }>("/api/v1/memories", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    toggleMemoryFavorite: (photoId: string) =>
      request<{ photo: MemoryPhotoDTO }>("/api/v1/memories", {
        method: "PATCH",
        body: JSON.stringify({ photoId }),
      }),

    // Cinema / Entertainment (CRT-07)
    searchEntertainment: (q: string) =>
      request<{ results: EntertainmentSearchHit[] }>(`/api/v1/entertainment/search?q=${encodeURIComponent(q)}`),
    saveWatchlistItem: (item: Omit<WatchlistItemDTO, "id" | "userId" | "updatedAt"> & { id?: string }) =>
      request<{ entry: WatchlistItemDTO }>("/api/v1/watchlist", {
        method: "POST",
        body: JSON.stringify(item),
      }),

    // Music (TAP-08)
    searchMusic: (provider: "jamendo" | "spotify", q: string) =>
      request<{ results: MusicTrackDTO[]; error?: string }>(
        `/api/v1/music/search?provider=${provider}&q=${encodeURIComponent(q)}`
      ),

    // Reading (LIB-09)
    searchBooks: (q: string) =>
      request<{ results: BookSearchHit[] }>(`/api/v1/reading/search?q=${encodeURIComponent(q)}`),
    saveBook: (book: Omit<BookEntryDTO, "id" | "userId" | "updatedAt"> & { id?: string }) =>
      request<{ book: BookEntryDTO }>("/api/v1/reading/library", {
        method: "POST",
        body: JSON.stringify(book),
      }),

    // Settings / Privacy (SYS-00)
    updatePrivacy: (patch: Partial<PrivacyPermissionDTO>) =>
      request<PrivacyPermissionDTO>("/api/v1/privacy", {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
  };
}

export type DayspaceClient = ReturnType<typeof createDayspaceClient>;
