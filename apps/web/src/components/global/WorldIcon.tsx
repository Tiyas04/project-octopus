import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  Compass,
  Feather,
  Film,
  Flame,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Music2,
  Sparkles,
  Sun,
  UtensilsCrossed,
} from "lucide-react";
import type { WorldId } from "@/types/dayspace";

export function WorldIcon({
  id,
  className = "h-4 w-4",
}: {
  id: WorldId;
  className?: string;
}) {
  switch (id) {
    case "home":
      return <Home className={className} />;
    case "planner":
      return <CalendarDays className={className} />;
    case "tasks":
      return <CheckSquare className={className} />;
    case "growth":
      return <Flame className={className} />;
    case "journal":
      return <Feather className={className} />;
    case "memories":
      return <ImageIcon className={className} />;
    case "entertainment":
      return <Film className={className} />;
    case "music":
      return <Music2 className={className} />;
    case "reading":
      return <BookOpen className={className} />;
    case "chill":
      return <Sun className={className} />;
    case "travel":
      return <Compass className={className} />;
    case "learning":
      return <GraduationCap className={className} />;
    case "food":
      return <UtensilsCrossed className={className} />;
    case "ai":
      return <Sparkles className={className} />;
  }
}
