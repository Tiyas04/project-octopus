import { z } from "zod";

export const taskStatusSchema = z.enum([
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]);

export const prioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(180),
  description: z.string().max(2000).optional(),
  projectId: z.string().nullable().optional(),
  status: taskStatusSchema.optional().default("TODO"),
  priority: prioritySchema.optional().default("MEDIUM"),
  category: z.string().trim().max(40).optional().default("Personal"),
  labels: z.array(z.string().trim().max(30)).optional().default([]),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  subtasks: z.array(z.string().trim().min(1).max(160)).optional().default([]),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  description: z.string().max(2000).optional(),
  projectId: z.string().nullable().optional(),
  status: taskStatusSchema.optional(),
  priority: prioritySchema.optional(),
  category: z.string().trim().max(40).optional(),
  labels: z.array(z.string().trim().max(30)).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  subtasks: z
    .array(
      z.object({
        id: z.string(),
        title: z.string().min(1).max(160),
        completed: z.boolean(),
      })
    )
    .optional(),
});

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Event title is required").max(160),
  description: z.string().max(1000).optional(),
  location: z.string().max(180).optional(),
  category: z.string().trim().max(40).optional().default("Focus"),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default("#334155"),
  isAllDay: z.boolean().optional().default(false),
  calendarDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional().default("09:00"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).optional().default("10:00"),
});

export const createHabitSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().max(400).optional().default(""),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default("#16A34A"),
  frequency: z.enum(["DAILY", "WEEKLY"]).optional().default("DAILY"),
  targetCount: z.number().int().min(1).max(20).optional().default(1),
});

export const createGoalSchema = z.object({
  title: z.string().trim().min(1).max(140),
  description: z.string().max(600).optional().default(""),
  category: z.string().max(40).optional().default("Personal"),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default("#F59E0B"),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  milestones: z.array(z.string().trim().min(1).max(140)).optional().default([]),
});

export const createJournalSchema = z.object({
  title: z.string().trim().min(1).max(180),
  content: z.string().min(1).max(25000),
  mood: z.string().trim().max(40).optional().default("Reflective"),
  tags: z.array(z.string().trim().max(30)).optional().default([]),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isDraft: z.boolean().optional().default(false),
  linkedContext: z.string().max(120).optional(),
});

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  handle: z.string().trim().min(2).max(40).optional(),
  bio: z.string().max(300).optional(),
  timezone: z.string().max(64).optional(),
  isPublicBlog: z.boolean().optional(),
  dailyFocusTarget: z.number().int().min(1).max(12).optional(),
  preferredAIProvider: z.enum(["groq", "gemini"]).optional(),
  weekStartsOn: z.union([z.literal(0), z.literal(1)]).optional(),
  timeFormat: z.enum(["12h", "24h"]).optional(),
});

export const updatePrivacySchema = z.object({
  allowAIJournalRead: z.boolean().optional(),
  allowAINotesRead: z.boolean().optional(),
  allowAITasksRead: z.boolean().optional(),
  allowAIMediaRead: z.boolean().optional(),
  allowAIPhotosRead: z.boolean().optional(),
  allowPublicProfile: z.boolean().optional(),
});

export const createAIMessageSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().trim().min(1).max(4000),
  provider: z.enum(["groq", "gemini"]).optional(),
});
