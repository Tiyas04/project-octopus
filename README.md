# DAYSPACE — Personal Life OS

> **Different activities. Different worlds. One DAYSPACE.**

A multi-world Next.js personal Life OS built directly from [PLAN.md](./PLAN.md). Every module has its own palette, typography, layout, and atmosphere while sharing one global navigation shell, REST API (`/api/v1/*`), Prisma schema, privacy boundary, and provider adapter layer.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it opens straight into the **DAYSPACE Command Centre** (`/home`).

No external API keys are required to run right now: every provider falls back cleanly to local/demo mode until you paste credentials into `.env.local`.

## Environment Configuration

All API keys and environment variables live in `.env.local` (gitignored). See `.env.example` for the complete template:

- **Clerk** (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`)
- **Neon PostgreSQL + Prisma** (`DATABASE_URL`, `DIRECT_URL`) — schema at `prisma/schema.prisma`
- **Cloudinary** (`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)
- **Groq AI** (`GROQ_API_KEY`, `GROQ_MODEL`)
- **Google Gemini** (`GEMINI_API_KEY`, `GEMINI_MODEL`)
- **TMDB** (`TMDB_API_KEY`, `TMDB_READ_ACCESS_TOKEN`)
- **Open Library** (`OPEN_LIBRARY_USER_AGENT`) — live without a key
- **Jamendo** (`JAMENDO_CLIENT_ID`) & optional **Spotify** (`SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`)

You can verify live vs demo provider readiness anytime inside the app at **`/settings`** or via `GET /api/v1/health`.

## Worlds Included

| World | Route | Aesthetic |
|---|---|---|
| Command Centre | `/home` | Warm architectural gateway |
| Planner | `/planner` | Swiss-editorial structured calendar |
| Tasks & Projects | `/tasks` | Focused board & list workspace |
| Growth Space | `/growth` | Energetic botanical habits & milestones |
| Journal & Public Blog | `/journal` | Warm paper magazine (private & public separated) |
| Memory Vault | `/memories` | Cinematic dark gallery & lightbox |
| Entertainment Lounge | `/entertainment` | Dark streaming lounge (TMDB ready) |
| Music Room | `/music` | Audiophile dusk vinyl player (Jamendo ready) |
| Reading Room | `/reading` | Sunlit literary bookshelf (Open Library live) |
| Chill Zone | `/chill` | Playful pastel mood-based activity studio |
| Travel & Places | `/travel` | Alpine atlas itineraries & saved places |
| Learning & Skills | `/learning` | Studio notebook & study logs |
| Food & Recipes | `/food` | Editorial Mediterranean cookbook |
| DAYSPACE AI | `/ai` | Aurora obsidian companion with human confirmations |
| Settings & Keys | `/settings` | Privacy permissions & env provider status |

## Custom Visual Assets

- Brand SVGs: `public/brand/dayspace-mark.svg`, `dayspace-wordmark.svg`, `dayspace-wordmark-dark.svg`
- World Artwork SVGs: `public/artwork/*.svg` (10 layered vector illustrations)
