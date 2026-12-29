export type WorldId =
  | "home"
  | "planner"
  | "tasks"
  | "growth"
  | "journal"
  | "memories"
  | "entertainment"
  | "music"
  | "reading"
  | "chill"
  | "travel"
  | "learning"
  | "food"
  | "ai";

export type TaskStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type WatchStatus = "WANT_TO_WATCH" | "WATCHING" | "COMPLETED" | "ON_HOLD" | "DROPPED";
export type ReadingStatus = "WANT_TO_READ" | "CURRENTLY_READING" | "COMPLETED" | "PAUSED" | "DROPPED";
export type BlogStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface UserProfileDTO {
  id: string;
  displayName: string;
  handle: string;
  email: string;
  bio: string;
  timezone: string;
  isPublicBlog: boolean;
  dailyFocusTarget: number;
  preferredAIProvider: "groq" | "gemini";
  weekStartsOn: 0 | 1;
  timeFormat: "12h" | "24h";
}

export interface PrivacyPermissionDTO {
  allowAIJournalRead: boolean;
  allowAINotesRead: boolean;
  allowAITasksRead: boolean;
  allowAIMediaRead: boolean;
  allowAIPhotosRead: boolean;
  allowPublicProfile: boolean;
}

export interface SubtaskDTO {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskDTO {
  id: string;
  userId: string;
  projectId: string | null;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  category: string;
  labels: string[];
  dueDate: string | null; // YYYY-MM-DD
  scheduledStart?: string | null;
  scheduledEnd?: string | null;
  subtasks: SubtaskDTO[];
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDTO {
  id: string;
  userId: string;
  title: string;
  description: string;
  colorHex: string;
  dueDate: string | null;
  archived: boolean;
  createdAt: string;
}

export interface CalendarEventDTO {
  id: string;
  userId: string;
  title: string;
  description?: string;
  location?: string;
  category: string;
  colorHex: string;
  isAllDay: boolean;
  startAt: string; // ISO UTC
  endAt: string; // ISO UTC
  calendarDate: string; // YYYY-MM-DD
}

export interface HabitDTO {
  id: string;
  userId: string;
  title: string;
  description: string;
  colorHex: string;
  icon: string;
  frequency: "DAILY" | "WEEKLY";
  targetCount: number;
  completedDates: string[]; // YYYY-MM-DD[]
  streak: number;
  createdAt: string;
}

export interface GoalMilestoneDTO {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string | null;
}

export interface GoalDTO {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  colorHex: string;
  targetDate: string | null;
  milestones: GoalMilestoneDTO[];
  progressPct: number;
  completed: boolean;
}

export interface JournalEntryDTO {
  id: string;
  userId: string;
  title: string;
  content: string;
  excerpt: string;
  mood: string;
  tags: string[];
  entryDate: string; // YYYY-MM-DD
  isDraft: boolean;
  wordCount: number;
  linkedContext?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostDTO {
  id: string;
  userId: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverUrl: string;
  readingTime: number;
  status: BlogStatus;
  publishedAt: string | null;
}

export interface MemoryPhotoDTO {
  id: string;
  userId: string;
  albumId: string | null;
  title: string;
  caption: string;
  locationName: string;
  takenAt: string; // YYYY-MM-DD
  year: number;
  imageUrl: string;
  isFavorite: boolean;
  tags: string[];
  camera?: string;
  palette: string;
}

export interface AlbumDTO {
  id: string;
  userId: string;
  title: string;
  description: string;
  year: number;
  coverUrl: string;
}

export interface WatchlistItemDTO {
  id: string;
  userId: string;
  provider: "tmdb" | "local";
  externalId: string;
  type: "MOVIE" | "SERIES";
  title: string;
  overview: string;
  releaseYear: number;
  genres: string[];
  ratingAvg: number;
  userRating: number | null;
  review: string;
  status: WatchStatus;
  posterUrl: string;
  backdropAccent: string;
  currentSeason?: number;
  currentEpisode?: number;
  totalEpisodes?: number;
  updatedAt: string;
}

export interface BookEntryDTO {
  id: string;
  userId: string;
  provider: "openlibrary" | "local";
  externalId: string;
  title: string;
  authors: string[];
  publishYear: number;
  pageCount: number;
  currentPage: number;
  status: ReadingStatus;
  rating: number | null;
  review: string;
  coverAccent: string;
  coverUrl?: string;
  quotes: string[];
  notes: string[];
  updatedAt: string;
}

export interface MusicTrackDTO {
  id: string;
  provider: "jamendo" | "youtube" | "spotify" | "local";
  externalId: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  mood: string;
  genre: string;
  accent: string;
  artworkUrl: string;
  audioUrl?: string;
  youtubeId?: string;
  isFavorite: boolean;
}

export interface PlaylistDTO {
  id: string;
  userId: string;
  title: string;
  description: string;
  mood: string;
  trackIds: string[];
}

export interface ChillActivityDTO {
  id: string;
  title: string;
  description: string;
  moods: string[];
  durationMinutes: number;
  energy: "low" | "medium" | "high";
  setting: "indoor" | "outdoor";
  category: string;
  saved: boolean;
}

export interface TripItemDTO {
  id: string;
  dayNumber: number;
  title: string;
  location: string;
  notes: string;
  expense?: number;
}

export interface TripDTO {
  id: string;
  userId: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  coverUrl: string;
  notes: string;
  items: TripItemDTO[];
}

export interface SavedPlaceDTO {
  id: string;
  name: string;
  country: string;
  category: string;
  visited: boolean;
  notes: string;
  coordinates: { lat: number; lng: number };
}

export interface LearningGoalDTO {
  id: string;
  userId: string;
  title: string;
  topic: string;
  targetHours: number;
  loggedHours: number;
  progressPct: number;
  resources: { title: string; type: string; url: string }[];
  notes: string;
}

export interface RecipeDTO {
  id: string;
  title: string;
  category: string;
  cuisine: string;
  prepMinutes: number;
  servings: number;
  imageUrl: string;
  ingredients: string[];
  instructions: string[];
  saved: boolean;
  collection: string;
}

export interface NotificationDTO {
  id: string;
  title: string;
  body: string;
  module: WorldId;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityRecordDTO {
  id: string;
  module: WorldId;
  action: string;
  summary: string;
  occurredAt: string;
}

export interface AIActionProposalDTO {
  id: string;
  actionType: "CREATE_TASK" | "CREATE_EVENT" | "CREATE_HABIT" | "BREAKDOWN_GOAL" | "SAVE_ACTIVITY";
  summary: string;
  payload: Record<string, unknown>;
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  createdAt: string;
}

export interface AIMessageDTO {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider: "groq" | "gemini" | "local";
  createdAt: string;
  proposals?: AIActionProposalDTO[];
}

export interface AIConversationDTO {
  id: string;
  title: string;
  provider: "groq" | "gemini";
  messages: AIMessageDTO[];
  updatedAt: string;
}

export interface DayspaceSnapshot {
  profile: UserProfileDTO;
  privacy: PrivacyPermissionDTO;
  tasks: TaskDTO[];
  projects: ProjectDTO[];
  events: CalendarEventDTO[];
  habits: HabitDTO[];
  goals: GoalDTO[];
  journal: JournalEntryDTO[];
  blogPosts: BlogPostDTO[];
  albums: AlbumDTO[];
  photos: MemoryPhotoDTO[];
  watchlist: WatchlistItemDTO[];
  books: BookEntryDTO[];
  tracks: MusicTrackDTO[];
  playlists: PlaylistDTO[];
  chillActivities: ChillActivityDTO[];
  trips: TripDTO[];
  savedPlaces: SavedPlaceDTO[];
  learningGoals: LearningGoalDTO[];
  recipes: RecipeDTO[];
  notifications: NotificationDTO[];
  activities: ActivityRecordDTO[];
  conversations: AIConversationDTO[];
}
