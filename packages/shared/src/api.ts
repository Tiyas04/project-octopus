import type {
  CalendarEventDTO,
  DayspaceSnapshot,
  GoalDTO,
  HabitDTO,
  JournalEntryDTO,
  Priority,
  SubtaskDTO,
  TaskDTO,
  TaskStatus,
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
  calendarDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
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
  entryDate: string; // YYYY-MM-DD
  isDraft: boolean;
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

    createTask: (input: CreateTaskInput) =>
      request<TaskDTO>("/api/v1/tasks", {
        method: "POST",
        body: JSON.stringify(input),
      }),

    updateTask: (taskId: string, input: UpdateTaskInput) =>
      request<TaskDTO>(`/api/v1/tasks/${encodeURIComponent(taskId)}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),

    deleteTask: (taskId: string) =>
      request<{ ok: boolean }>(`/api/v1/tasks/${encodeURIComponent(taskId)}`, {
        method: "DELETE",
      }),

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

    saveJournalEntry: (input: SaveJournalInput) =>
      request<JournalEntryDTO>("/api/v1/journal", {
        method: "POST",
        body: JSON.stringify({ tags: [], ...input }),
      }),

    deleteJournalEntry: (entryId: string) =>
      request<{ ok: boolean }>(`/api/v1/journal/${encodeURIComponent(entryId)}`, {
        method: "DELETE",
      }),
  };
}

export type DayspaceClient = ReturnType<typeof createDayspaceClient>;
