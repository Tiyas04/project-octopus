import type { WorldId } from "@/types/dayspace";

export interface WorldMeta {
  id: WorldId;
  label: string;
  shortLabel: string;
  href: string;
  group: "Core" | "Expression" | "Culture & Play" | "Explore" | "Companion";
  tagline: string;
  mood: string;
  theme: "light" | "dark";
  accent: string;
  artwork?: string;
}

export const WORLDS: WorldMeta[] = [
  {
    id: "home",
    label: "Command Centre",
    shortLabel: "Home",
    href: "/home",
    group: "Core",
    tagline: "Modern, balanced & welcoming gateway",
    mood: "Warm Architectural",
    theme: "light",
    accent: "#B45309",
    artwork: "/artwork/home-horizon.svg",
  },
  {
    id: "planner",
    label: "Planner",
    shortLabel: "Planner",
    href: "/planner",
    group: "Core",
    tagline: "Structured calendars, blocks & rhythm",
    mood: "Swiss Editorial",
    theme: "light",
    accent: "#0F766E",
  },
  {
    id: "tasks",
    label: "Tasks & Projects",
    shortLabel: "Tasks",
    href: "/tasks",
    group: "Core",
    tagline: "Focused workspace & momentum",
    mood: "Clean Precision",
    theme: "light",
    accent: "#1D4ED8",
  },
  {
    id: "growth",
    label: "Growth Space",
    shortLabel: "Growth",
    href: "/growth",
    group: "Core",
    tagline: "Habits, streaks & joyful milestones",
    mood: "Energetic & Botanical",
    theme: "light",
    accent: "#059669",
  },
  {
    id: "journal",
    label: "Journal Studio",
    shortLabel: "Journal",
    href: "/journal",
    group: "Expression",
    tagline: "Private reflections & separate public blog",
    mood: "Warm Paper Magazine",
    theme: "light",
    accent: "#9A4A3A",
    artwork: "/artwork/journal-desk.svg",
  },
  {
    id: "memories",
    label: "Memory Vault",
    shortLabel: "Memories",
    href: "/memories",
    group: "Expression",
    tagline: "Cinematic gallery, albums & film archive",
    mood: "Dark Gallery",
    theme: "dark",
    accent: "#F59E0B",
    artwork: "/artwork/memory-coastal.svg",
  },
  {
    id: "entertainment",
    label: "Entertainment Lounge",
    shortLabel: "Cinema",
    href: "/entertainment",
    group: "Culture & Play",
    tagline: "Films, series, ratings & episode tracker",
    mood: "Prestige Dark Theatre",
    theme: "dark",
    accent: "#E11D48",
    artwork: "/artwork/cinema-noir.svg",
  },
  {
    id: "music",
    label: "Music Room",
    shortLabel: "Music",
    href: "/music",
    group: "Culture & Play",
    tagline: "Atmospheric listening, playlists & moods",
    mood: "Audiophile Dusk",
    theme: "dark",
    accent: "#8B5CF6",
    artwork: "/artwork/music-vinyl.svg",
  },
  {
    id: "reading",
    label: "Reading Room",
    shortLabel: "Reading",
    href: "/reading",
    group: "Culture & Play",
    tagline: "Peaceful bookshelf, sessions & quotes",
    mood: "Sunlit Literary",
    theme: "light",
    accent: "#7B5639",
    artwork: "/artwork/reading-library.svg",
  },
  {
    id: "chill",
    label: "Chill Zone",
    shortLabel: "Chill",
    href: "/chill",
    group: "Culture & Play",
    tagline: "Low-pressure ideas matched to your mood",
    mood: "Playful Pastel Studio",
    theme: "light",
    accent: "#0D9488",
    artwork: "/artwork/chill-botanical.svg",
  },
  {
    id: "travel",
    label: "Travel & Places",
    shortLabel: "Travel",
    href: "/travel",
    group: "Explore",
    tagline: "Itineraries, pinned places & trip stories",
    mood: "Alpine Atlas",
    theme: "light",
    accent: "#1D5B79",
    artwork: "/artwork/travel-alps.svg",
  },
  {
    id: "learning",
    label: "Learning & Skills",
    shortLabel: "Learning",
    href: "/learning",
    group: "Explore",
    tagline: "Focused study logs & resource libraries",
    mood: "Crisp Studio Notebook",
    theme: "light",
    accent: "#4338CA",
  },
  {
    id: "food",
    label: "Food & Recipes",
    shortLabel: "Food",
    href: "/food",
    group: "Explore",
    tagline: "Warm kitchen stories & saved recipes",
    mood: "Editorial Cookbook",
    theme: "light",
    accent: "#C2410C",
    artwork: "/artwork/food-table.svg",
  },
  {
    id: "ai",
    label: "DAYSPACE AI",
    shortLabel: "AI",
    href: "/ai",
    group: "Companion",
    tagline: "Permission-first companion with confirmations",
    mood: "Aurora Obsidian",
    theme: "dark",
    accent: "#38BDF8",
    artwork: "/artwork/ai-orb.svg",
  },
];

export const WORLD_BY_ID: Record<WorldId, WorldMeta> = Object.fromEntries(
  WORLDS.map((w) => [w.id, w])
) as Record<WorldId, WorldMeta>;

export function getWorldFromPath(pathname: string): WorldMeta {
  const match = WORLDS.find((w) => pathname === w.href || pathname.startsWith(`${w.href}/`));
  return match ?? WORLDS[0];
}
