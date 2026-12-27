
# DAYSPACE — Complete Product & Development Plan

> **Version:** 1.0  
> **Status:** Product Blueprint  
> **Date:** December 2026  
> **Initial Platform:** Web Application  
> **Future Platform:** Android and iOS  
> **Core Philosophy:** Different activities. Different worlds. One DAYSPACE.

---

# 1. PRODUCT VISION

## 1.1 What is DAYSPACE?

DAYSPACE is an all-in-one personal Life OS designed to bring everyday life management, productivity, creativity, entertainment, memories, learning and personal growth into one connected digital environment.

It is not just a productivity dashboard or task management application.

It is a personal digital space where users can:

- Organize their daily lives.
- Manage tasks, projects and schedules.
- Track habits and personal goals.
- Write journals and maintain notes.
- Store photographs and memories.
- Discover movies, series, books and music.
- Track reading and entertainment activities.
- Explore hobbies and new activities.
- Plan trips and maintain travel memories.
- Learn new skills.
- Get personalized AI assistance.
- Review their personal history through timelines and yearly recaps.

The entire application should revolve around the user's life and activities rather than isolated modules.

## 1.2 Core Philosophy

**Different activities. Different worlds. One DAYSPACE.**

Every activity deserves its own visual experience.

Planning should feel structured and focused.

Journaling should feel personal and expressive.

Entertainment should feel cinematic.

Reading should feel peaceful and literary.

Memories should feel immersive.

AI should feel intelligent and conversational.

We will not force one visual language across every page.

Instead, each module will have its own:

- Color palette.
- Typography.
- Layout.
- Visual identity.
- Interaction patterns.
- Animations.
- Components.
- Overall atmosphere.

All modules will remain connected through a shared DAYSPACE identity, global navigation, authentication, database and user experience.

---

# 2. PRODUCT OBJECTIVES

1. Build a unified personal Life OS.
2. Connect productivity with leisure and personal interests.
3. Make everyday planning simple and enjoyable.
4. Create a personal archive of activities and memories.
5. Provide intelligent AI assistance.
6. Keep personal information private by default.
7. Support meaningful connections between modules.
8. Build a responsive web application first.
9. Design the backend for future native mobile applications.
10. Make the application modular and extensible.

---

# 3. COMPLETE MODULE STRUCTURE

## 3.1 Central Home — DAYSPACE Command Centre

The central home is the primary entry point into DAYSPACE.

### Features

- Personalized greeting.
- Current date and time.
- Daily inspirational quote.
- Today's priorities.
- Upcoming events.
- Pending tasks.
- Habit progress.
- Goal progress.
- Quick task creation.
- Recent journal entries.
- Recently added memories.
- Currently reading.
- Watchlist highlights.
- Recently played music, where available.
- AI-generated suggestions.
- Quick access to all modules.

### Design Direction

- Balanced and welcoming.
- Modern, elegant and highly scannable.
- Personalized widgets.
- Flexible layout.
- Minimal clutter.
- Beautiful typography.
- Clear visual hierarchy.

The central home should be a gateway to the different DAYSPACE experiences rather than a page containing every possible feature.

---

## 3.2 Planner

A complete personal planning environment.

### Features

- Daily calendar.
- Weekly calendar.
- Monthly calendar.
- Agenda view.
- Task scheduling.
- Event creation.
- Deadlines.
- Recurring tasks.
- Recurring events.
- Reminders.
- Priority management.
- Categories and labels.
- Time blocking.
- Calendar-task integration.
- Task completion history.
- Schedule overview.

### Design Direction

- Minimal.
- Structured.
- Professional.
- Highly readable.
- Information-rich.
- Focus-oriented.

---

## 3.3 Tasks & Projects

A dedicated task and project management workspace.

### Features

- Quick task creation.
- Task descriptions.
- Due dates.
- Priorities.
- Categories.
- Labels.
- Subtasks.
- Project grouping.
- Recurring tasks.
- Task status.
- Task history.
- Completion tracking.
- Search and filtering.
- Project progress.

### Task Statuses

- Backlog.
- To Do.
- In Progress.
- Completed.
- Cancelled.

### Design Direction

- Focused workspace.
- Strong typography.
- Clear hierarchy.
- Fast interactions.
- Minimal distractions.

---

## 3.4 Habits & Goals — Growth Space

A personal development and habit-tracking environment.

### Features

- Habit creation.
- Daily check-ins.
- Weekly check-ins.
- Habit schedules.
- Streak tracking.
- Completion history.
- Goal creation.
- Goal milestones.
- Progress tracking.
- Achievement system.
- Personal growth statistics.
- Habit calendar.

### Design Direction

- Energetic.
- Motivating.
- Gamified.
- Colorful.
- Visual progress indicators.
- Reward-oriented interactions.

The system should encourage consistency without making users feel guilty when they miss a day.

---

## 3.5 Journal & Writing Studio

A private digital journal and writing environment.

### Features

- Daily journal entries.
- Rich-text editor.
- Entry titles.
- Date and time.
- Mood tracking.
- Tags.
- Search.
- Draft saving.
- Autosave.
- Journal calendar.
- Writing prompts.
- Attachments.
- Photo integration.
- Links to trips, books and memories.

### Separate Public Blog

The blog should be a separate publishing feature.

Features:

- Public articles.
- Drafts.
- Publishing.
- Categories.
- Cover images.
- Tags.
- Reading time.
- Rich-text content.
- Public profile or blog page.

Private journal entries must never become public automatically.

### Design Direction

- Editorial.
- Warm.
- Personal.
- Magazine-inspired.
- Beautiful typography.
- Paper-inspired textures.
- Distraction-free writing.

---

## 3.6 Memory Vault

A personal photograph and memory archive.

### Features

- Photo uploads.
- Albums.
- Captions.
- Tags.
- Favorites.
- Date-based gallery.
- Timeline view.
- Photo metadata.
- Memory descriptions.
- Links to journal entries.
- Links to trips and events.
- Memory search.
- Year-based browsing.

### Design Direction

- Cinematic.
- Immersive.
- Photography-focused.
- Image-led.
- Elegant transitions.
- Full-screen viewing.
- Visual storytelling.

---

## 3.7 Entertainment Lounge

A personal movie and television tracking platform.

### Features

- Movie discovery.
- Series discovery.
- Search.
- Movie details.
- Series details.
- Genre browsing.
- Watchlist.
- Watched history.
- Personal ratings.
- Reviews.
- Viewing dates.
- Season tracking.
- Episode tracking.
- Currently watching.
- Completed series.
- Paused series.
- Dropped series.
- Personalized recommendations.

### Status Options

- Want to Watch.
- Watching.
- Completed.
- On Hold.
- Dropped.

### API

Primary provider: TMDB.

TMDB will provide external entertainment metadata.

Personal watchlists, ratings, reviews and progress will be stored in DAYSPACE's own database.

### Design Direction

- Cinematic.
- Dark.
- Immersive.
- Poster-led.
- Large artwork.
- Streaming-platform-inspired.
- Atmospheric backgrounds.

---

## 3.8 Music Room

A personal music discovery and listening environment.

### Features

- Music discovery.
- Track search.
- Playlist creation.
- Saved tracks.
- Favorite music.
- Music categories.
- YouTube embeds.
- Jamendo integration.
- Optional Spotify integration.
- Recently played music, where permitted.

### APIs and Integrations

- YouTube IFrame Player.
- Jamendo API.
- Optional Spotify integration.

### Important Considerations

Music playback must follow the provider's embedding rules, API restrictions and licensing requirements.

Spotify should remain optional rather than becoming a dependency for the entire music experience.

### Design Direction

- Atmospheric.
- Immersive.
- Album-art-focused.
- Dark gradients.
- Beautiful player controls.
- Expressive visualizations.

---

## 3.9 Reading Room

A personal digital bookshelf and reading tracker.

### Features

- Book discovery.
- Book search.
- Personal bookshelf.
- Reading status.
- Reading progress.
- Reading sessions.
- Reading goals.
- Personal notes.
- Favorite quotes.
- Reviews.
- Ratings.
- Completed books.
- Reading history.

### Reading Status

- Want to Read.
- Currently Reading.
- Completed.
- Paused.
- Dropped.

### API

Primary provider: Open Library.

Book metadata will be retrieved from Open Library and personal reading information will remain inside DAYSPACE.

### Design Direction

- Literary.
- Peaceful.
- Warm.
- Bookshelf-inspired.
- Editorial typography.
- Paper-like textures.
- Reading-focused.

---

## 3.10 Chill Zone

A space for relaxation and discovering activities.

### Features

- Activity suggestions.
- Mood-based recommendations.
- Time-based suggestions.
- Energy-based recommendations.
- Indoor activities.
- Outdoor activities.
- Hobbies.
- Random activity generator.
- Saved activities.
- Personal interests.

### Example

The user selects:

- Mood: Bored.
- Available time: 30 minutes.
- Energy: Low.

DAYSPACE suggests activities appropriate to those preferences.

### Design Direction

- Playful.
- Relaxed.
- Colorful.
- Creative.
- Experimental.
- Low-pressure.

---

## 3.11 Travel & Places

A personal travel planning and location archive.

### Features

- Trip creation.
- Trip dates.
- Destination information.
- Saved places.
- Travel itinerary.
- Daily activities.
- Maps.
- Travel notes.
- Trip expenses, if enabled.
- Photo integration.
- Travel memories.

### Design Direction

- Exploratory.
- Visual.
- Map-oriented.
- Travel magazine-inspired.
- Photography-focused.

Map and geocoding providers will be selected after reviewing usage policies, pricing and production requirements.

---

## 3.12 Learning & Skills

A personal learning management space.

### Features

- Learning goals.
- Skills tracking.
- Topic collections.
- Learning resources.
- Bookmarks.
- Study sessions.
- Progress tracking.
- Milestones.
- Personal notes.
- Learning history.

### Design Direction

- Structured.
- Encouraging.
- Clean.
- Progress-oriented.

---

## 3.13 Food & Recipes

A personal recipe collection and food discovery environment.

### Features

- Recipe discovery.
- Recipe search.
- Saved recipes.
- Ingredients.
- Cooking instructions.
- Food categories.
- Personal collections.
- Meal ideas.
- Optional meal planning.
- Shopping lists.

### Potential API

TheMealDB, subject to production and commercial-use requirements.

### Design Direction

- Warm.
- Colorful.
- Appetising.
- Image-heavy.
- Recipe editorial style.

---

## 3.14 Personal Finance — Optional Future Module

Potential features:

- Expense tracking.
- Budget planning.
- Monthly summaries.
- Categories.
- Savings goals.
- Financial notes.

This module is not part of the initial MVP.

It should initially use manually entered data rather than bank credential integrations.

---

## 3.15 DAYSPACE AI

The intelligent personal assistant of DAYSPACE.

### Features

- Natural-language task creation.
- Task breakdown.
- Goal planning.
- Daily planning suggestions.
- Weekly planning.
- Personal search.
- Book recommendations.
- Movie recommendations.
- Activity suggestions.
- Writing assistance.
- Journal summaries with permission.
- Weekly recaps.
- Monthly recaps.
- Yearly recaps.
- Personal insights.
- Voice interaction in a future phase.

### Example Commands

- "Add a task to finish my assignment tomorrow."
- "Plan my day."
- "Break this goal into smaller steps."
- "Suggest something to watch tonight."
- "Find the books I haven't finished."
- "Summarize my reading progress this month."
- "What did I do last Sunday?"

### AI Safety

The AI must not directly modify the database.

It should propose structured actions through the backend.

Important operations such as deleting, publishing, rescheduling or modifying multiple records must require user confirmation.

Private journal entries, photographs, financial information and personal notes must not enter AI context without explicit permission.

---

# 4. DESIGN SYSTEM AND VISUAL ARCHITECTURE

## 4.1 Core Design Principle

Every module receives its own design language.

There is no requirement that every module use the same:

- Colors.
- Typography.
- Layout.
- Card style.
- Background.
- Animation.
- Interaction pattern.

## 4.2 Design Identity Table

| Module | Design Identity |
|---|---|
| Central Home | Modern, balanced, welcoming |
| Planner | Minimal, structured, professional |
| Tasks | Focused, efficient, clean |
| Growth Space | Energetic, gamified, colorful |
| Journal | Editorial, warm, nostalgic |
| Memory Vault | Cinematic, immersive |
| Entertainment | Dark, dramatic, streaming-inspired |
| Music Room | Atmospheric, artwork-driven |
| Reading Room | Literary, peaceful |
| Chill Zone | Playful, creative |
| Travel | Exploratory, visual |
| Learning | Structured, encouraging |
| Food | Warm, appetising |
| DAYSPACE AI | Futuristic, conversational |

## 4.3 Shared Global Design Elements

Only selected elements remain consistent across modules:

- DAYSPACE logo and identity.
- Global navigation.
- User account.
- Global search.
- Command menu.
- Notifications.
- Privacy controls.
- Accessibility principles.

## 4.4 Design Process

Every module must go through:

1. Purpose definition.
2. User journey definition.
3. Reference research.
4. Visual direction exploration.
5. Color palette selection.
6. Typography selection.
7. Component design.
8. Desktop layout.
9. Mobile layout.
10. Interaction design.
11. Motion and transitions.
12. Accessibility review.
13. Final design approval.

## 4.5 Design Order

1. Central Home.
2. Global navigation.
3. Planner.
4. Tasks & Projects.
5. Growth Space.
6. Journal.
7. Memory Vault.
8. Entertainment Lounge.
9. Music Room.
10. Reading Room.
11. Chill Zone.
12. DAYSPACE AI.
13. Remaining modules.

---

# 5. TECHNOLOGY STACK

## 5.1 Confirmed Backend and Platform Decisions

| Layer | Technology |
|---|---|
| Application framework | Next.js |
| Programming language | TypeScript |
| Database | PostgreSQL |
| Database provider | Neon |
| ORM | Prisma |
| Authentication | Clerk |
| File and image storage | Cloudinary |
| Initial AI provider | Groq |
| Secondary AI candidate | Gemini |
| Hosting | Vercel |
| Future mobile framework | React Native + Expo |

## 5.2 Frontend Technology Strategy

The exact frontend technologies are intentionally not finalized.

The design phase comes first.

Candidate technologies to evaluate:

| Technology | Potential Purpose |
|---|---|
| Tailwind CSS 4 | Styling foundation |
| Base UI | Accessible headless components |
| Motion for React | Animations and transitions |
| TanStack Query | Server-state management |
| Zustand | Client-side state |
| TanStack Virtual | Large timelines and feeds |
| Tiptap | Rich-text editor |
| FullCalendar | Calendar interface |
| React Three Fiber | Optional 3D experiences |
| React Compiler | Component optimization |

Technology selection must be based on actual design requirements, performance, accessibility, maintenance and compatibility.

Do not choose a library merely because it is new or uncommon.

---

# 6. SYSTEM ARCHITECTURE

## 6.1 Architecture Style

Use a modular monolith.

Do not introduce microservices during the initial development.

Each module should have its own business logic and service boundaries while sharing the same backend infrastructure.

## 6.2 Architecture Diagram

```text
                 USER
                   |
                   v
          NEXT.JS WEB APPLICATION
                   |
          +--------+--------+
          |                 |
          v                 v
      FRONTEND          GLOBAL UI
      MODULES           COMPONENTS
          |
          v
       REST API
          |
          v
   APPLICATION SERVICES
          |
   +------+------+----------------+
   |      |      |                |
   v      v      v                v
 DOMAIN  DATA   AI ORCHESTRATOR  PROVIDER
 LOGIC   LAYER                   ADAPTERS
          |      |                |
          v      v                v
        PRISMA  GROQ/GEMINI     EXTERNAL APIs
          |
          v
      NEON POSTGRESQL

          CLOUDINARY
          MEDIA STORAGE
```

## 6.3 Architectural Principles

- Keep business logic outside React components.
- Keep route handlers thin.
- Validate all incoming requests.
- Use domain services for application operations.
- Use repositories for database access.
- Use provider adapters for external services.
- Keep API credentials server-side.
- Make backend services reusable by the future mobile client.
- Avoid premature microservices.

---

# 7. DATABASE ARCHITECTURE

## 7.1 Database Selection

PostgreSQL hosted on Neon with Prisma.

### Why PostgreSQL?

DAYSPACE contains highly interconnected data:

- Tasks.
- Projects.
- Calendar events.
- Habits.
- Goals.
- Journal entries.
- Photos.
- Albums.
- Books.
- Movies.
- Reviews.
- Playlists.
- Trips.
- Notifications.

Relational constraints, transactions and structured queries make PostgreSQL a strong fit.

### Neon vs Appwrite

Neon is the preferred choice because DAYSPACE already uses PostgreSQL and Prisma.

Appwrite is a broader backend platform with additional services. It should be reconsidered only if those services become an actual requirement.

Use one primary database rather than splitting user data across multiple databases.

## 7.2 Proposed Database Models

These are conceptual entities, not the final Prisma schema.

### User Management

- UserProfile
- UserPreference
- UserSetting
- ConnectedAccount
- PrivacyPermission

### Planning

- Task
- Subtask
- Project
- CalendarEvent
- Reminder
- RecurrenceRule
- Category
- Tag

### Habits and Goals

- Habit
- HabitSchedule
- HabitCheckIn
- Goal
- GoalMilestone

### Journal and Notes

- JournalEntry
- BlogPost
- Note
- Collection
- Bookmark

### Memories

- PhotoAsset
- Album
- AlbumPhoto
- MemoryTag

### Entertainment

- MediaItem
- WatchlistEntry
- ViewingProgress
- MediaReview

### Reading

- Book
- ReadingListEntry
- ReadingSession
- ReadingNote
- Quote

### Music

- MusicItem
- Playlist
- PlaylistItem
- ListeningRecord

### Travel and Learning

- Trip
- TripItem
- SavedPlace
- LearningGoal
- LearningSession

### Food

- Recipe
- SavedRecipe

### Platform

- Notification
- ActivityRecord
- AIConversation
- AIMessage
- AIActionProposal
- AuditEvent

## 7.3 Database Rules

- Every private record must have an owner.
- Every query must respect authenticated ownership.
- Use indexes for commonly filtered fields.
- Use transactions for related writes.
- Store timestamps in UTC.
- Store the user's IANA timezone.
- Distinguish calendar dates from timestamps.
- Keep external provider IDs separate from internal IDs.
- Define deletion and retention behavior explicitly.

---

# 8. AUTHENTICATION AND AUTHORIZATION

## 8.1 Authentication Provider

Clerk.

### Responsibilities

- Registration.
- Login.
- Session management.
- User identity.
- Supported OAuth integrations.
- Future Expo authentication.

## 8.2 Authorization

- All personal records are private by default.
- Every protected request must verify ownership.
- Public blog posts require explicit publication.
- Private journal entries must remain private.
- AI permissions must be separate from authentication.
- Shared content requires explicit sharing permissions.

Authentication does not automatically grant access to every record.

---

# 9. FILE AND MEDIA STORAGE

## 9.1 Cloudinary

Cloudinary is the selected media storage provider.

### Upload Workflow

1. User requests an upload authorization.
2. Backend authenticates the user.
3. Backend validates file type and size.
4. Backend creates a signed upload authorization.
5. Browser uploads directly to Cloudinary.
6. Backend verifies and records the resulting asset.
7. PostgreSQL stores metadata and relationships.

### Security

- Never expose the Cloudinary API secret.
- Use signed uploads.
- Restrict accepted formats.
- Validate file size.
- Verify ownership before deletion.
- Keep private media access controlled.

---

# 10. AI ARCHITECTURE

## 10.1 AI Provider Strategy

Initial preference: Groq.

Secondary candidate: Gemini.

The architecture must support switching providers without changing the entire application.

## 10.2 AI Provider Adapter

Create a common interface for:

- Text generation.
- Structured output.
- Tool calling.
- Streaming.
- Error handling.
- Usage tracking.

Implement:

- GroqProvider.
- GeminiProvider.

The exact model should be chosen after testing representative DAYSPACE prompts.

## 10.3 AI Request Workflow

```text
User Request
     |
     v
AI Orchestrator
     |
     v
Retrieve Permitted Context
     |
     v
AI Provider
     |
     v
Structured Action Proposal
     |
     v
Server Validation
     |
     v
User Confirmation
     |
     v
Application Service
     |
     v
Database Update
```

## 10.4 AI Safety

- No direct database access for the model.
- Validate all tool arguments.
- Verify user ownership.
- Require confirmation for consequential actions.
- Keep sensitive context excluded by default.
- Minimize information sent to external providers.
- Make AI optional.
- Keep core application functionality independent of AI.

---

# 11. EXTERNAL API ARCHITECTURE

All external APIs should be accessed through provider adapters.

## 11.1 API Inventory

| Module | Provider | Priority |
|---|---|---|
| AI | Groq | P0 |
| Secondary AI | Gemini | P1 |
| Movies and Series | TMDB | P0 for entertainment phase |
| Books | Open Library | P1 |
| Music Playback | YouTube IFrame Player | P1 |
| Music Discovery | Jamendo | P1 |
| Optional Music | Spotify | P2 |
| Weather | Open-Meteo | P2 |
| Maps | OpenStreetMap ecosystem or alternative | P2 |
| Recipes | TheMealDB or alternative | P2 |
| Quotes | Local curated collection | P3 |
| Image Storage | Cloudinary | P0 |

P0 and P1 describe planned importance, not a requirement to integrate every service immediately.

## 11.2 API Integration Principles

- API keys stay on the server.
- Use provider adapters.
- Normalize external responses.
- Cache suitable metadata.
- Respect provider rate limits.
- Respect attribution and licensing.
- Handle external API failures gracefully.
- Track usage where possible.
- Avoid unnecessary requests.

## 11.3 External Data vs Personal Data

External APIs should provide discovery and metadata.

DAYSPACE's database should store:

- User watchlists.
- Ratings.
- Reviews.
- Reading progress.
- Notes.
- Saved music.
- Personal playlists.
- Favorites.
- Activity history.

Personal information must not depend on external providers remaining available.

## 11.4 Provider Verification

Before production release, verify:

- API credentials and access requirements.
- Commercial-use terms.
- Attribution.
- Rate limits.
- Caching restrictions.
- Playback permissions.
- Geographic restrictions.
- Current pricing.

A free development API key does not automatically grant permission for commercial production use.

---

# 12. REST API STRUCTURE

Use Next.js Route Handlers initially.

API prefix:

`/api/v1/`

## Proposed Endpoints

### Profile

```text
GET    /api/v1/profile
PATCH  /api/v1/profile
GET    /api/v1/preferences
PATCH  /api/v1/preferences
```

### Tasks

```text
GET    /api/v1/tasks
POST   /api/v1/tasks
GET    /api/v1/tasks/:taskId
PATCH  /api/v1/tasks/:taskId
DELETE /api/v1/tasks/:taskId
```

### Projects

```text
GET    /api/v1/projects
POST   /api/v1/projects
GET    /api/v1/projects/:projectId
PATCH  /api/v1/projects/:projectId
DELETE /api/v1/projects/:projectId
```

### Planner

```text
GET    /api/v1/calendar/events
POST   /api/v1/calendar/events
PATCH  /api/v1/calendar/events/:eventId
DELETE /api/v1/calendar/events/:eventId
```

### Habits

```text
GET    /api/v1/habits
POST   /api/v1/habits
POST   /api/v1/habits/:habitId/check-ins
```

### Goals

```text
GET    /api/v1/goals
POST   /api/v1/goals
PATCH  /api/v1/goals/:goalId
```

### Journal

```text
GET    /api/v1/journal
POST   /api/v1/journal
GET    /api/v1/journal/:entryId
PATCH  /api/v1/journal/:entryId
DELETE /api/v1/journal/:entryId
```

### Media

```text
POST   /api/v1/media/uploads/sign
GET    /api/v1/media/assets
DELETE /api/v1/media/assets/:assetId
```

### Entertainment

```text
GET    /api/v1/entertainment/search
GET    /api/v1/watchlist
POST   /api/v1/watchlist
PATCH  /api/v1/watchlist/:entryId
```

### Reading

```text
GET    /api/v1/reading/search
GET    /api/v1/reading/library
POST   /api/v1/reading/library
PATCH  /api/v1/reading/library/:entryId
```

### Music

```text
GET    /api/v1/music/search
GET    /api/v1/music/playlists
POST   /api/v1/music/playlists
```

### Timeline and Search

```text
GET    /api/v1/timeline
GET    /api/v1/search
```

### AI

```text
POST   /api/v1/ai/conversations
POST   /api/v1/ai/messages
POST   /api/v1/ai/actions/:actionId/confirm
POST   /api/v1/ai/actions/:actionId/reject
```

These are planned endpoint conventions. Implement each endpoint when its module is developed.

---

# 13. DATE AND TIME ARCHITECTURE

DAYSPACE is a date-centred application.

Date and timezone handling must be consistent across every module.

Rules:

- Store timestamps in UTC.
- Store the user's timezone.
- Display dates in the configured timezone.
- Use date-only fields for calendar dates.
- Interpret recurring tasks in the user's timezone.
- Handle daylight-saving transitions.
- Keep event start and end times explicit.
- Do not rely on the server's timezone.

The unified timeline should connect activities from every module.

---

# 14. SECURITY AND PRIVACY

## Security

- Verify authentication on protected endpoints.
- Enforce record ownership server-side.
- Validate all input.
- Sanitize rich text.
- Secure file uploads.
- Protect API credentials.
- Rate-limit sensitive endpoints.
- Avoid exposing private data in logs.
- Use secure session practices.
- Maintain audit records for sensitive operations.

## Privacy

- Private by default.
- Separate journal and blog visibility.
- Explicit AI permissions.
- User-controlled connected services.
- Account data export.
- Account deletion workflow.
- Defined retention policies.
- No public profile by default.

---

# 15. PERFORMANCE AND ACCESSIBILITY

## Performance

- Optimize images.
- Lazy-load heavy media.
- Paginate long lists.
- Virtualize large timelines where necessary.
- Avoid unnecessary client-side JavaScript.
- Cache external metadata.
- Avoid repeated database queries.
- Keep optional 3D features isolated.
- Monitor page performance.

## Accessibility

- Keyboard navigation.
- Semantic HTML.
- Accessible names.
- Visible focus indicators.
- Sufficient color contrast.
- Reduced-motion support.
- Accessible dialogs and menus.
- Screen-reader-friendly feedback.

Every module can have a different visual identity, but accessibility standards must remain consistent.

---

# 16. TESTING STRATEGY

## Unit Tests

Test:

- Domain logic.
- Validation.
- Date utilities.
- Recurrence.
- Habit calculations.
- Progress calculations.
- AI action validation.
- Provider response normalization.

## Integration Tests

Test:

- Prisma repositories.
- Application services.
- Authentication.
- Ownership checks.
- Upload workflows.
- Provider adapters.
- AI action workflows.

## End-to-End Tests

Test:

- Registration and login.
- Task creation and completion.
- Event creation.
- Habit check-in.
- Journal entry creation.
- Photo uploads.
- Movie and book saving.
- Personal search.
- AI action confirmation.
- Cross-user data isolation.

## Design Testing

Test:

- Desktop.
- Tablet.
- Mobile web.
- Empty states.
- Loading states.
- Error states.
- Long content.
- Keyboard navigation.
- Reduced motion.
- Accessibility.

---

# 17. PROJECT DIRECTORY STRUCTURE

Proposed structure:

```text
dayspace/
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (app)/
│   │   │   ├── home/
│   │   │   ├── planner/
│   │   │   ├── tasks/
│   │   │   ├── growth/
│   │   │   ├── journal/
│   │   │   ├── memories/
│   │   │   ├── entertainment/
│   │   │   ├── music/
│   │   │   ├── reading/
│   │   │   ├── chill/
│   │   │   ├── travel/
│   │   │   ├── learning/
│   │   │   └── ai/
│   │   │
│   │   └── api/
│   │       └── v1/
│   │
│   ├── experiences/
│   │   ├── home/
│   │   ├── planner/
│   │   ├── tasks/
│   │   ├── growth/
│   │   ├── journal/
│   │   ├── memories/
│   │   ├── entertainment/
│   │   ├── music/
│   │   ├── reading/
│   │   └── ai/
│   │
│   ├── components/
│   │   ├── global/
│   │   ├── primitives/
│   │   └── feedback/
│   │
│   ├── design-system/
│   │   ├── tokens/
│   │   ├── themes/
│   │   └── patterns/
│   │
│   ├── server/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── providers/
│   │   │   ├── ai/
│   │   │   ├── tmdb/
│   │   │   ├── books/
│   │   │   ├── music/
│   │   │   └── media/
│   │   ├── permissions/
│   │   └── jobs/
│   │
│   ├── schemas/
│   ├── types/
│   └── lib/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example
├── package.json
└── README.md
```

The exact directory structure can evolve during implementation.

---

# 18. ENVIRONMENT VARIABLES

Illustrative environment configuration:

```dotenv
# Application
NEXT_PUBLIC_APP_URL=

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# Neon / PostgreSQL
DATABASE_URL=
DIRECT_URL=

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Groq
GROQ_API_KEY=
GROQ_MODEL=

# Gemini
GEMINI_API_KEY=
GEMINI_MODEL=

# TMDB
TMDB_API_KEY=
TMDB_READ_ACCESS_TOKEN=

# Open Library
OPEN_LIBRARY_USER_AGENT=

# Jamendo
JAMENDO_CLIENT_ID=

# Optional Spotify
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=

# Optional future providers
MAP_PROVIDER_API_KEY=
RECIPE_PROVIDER_API_KEY=
```

Never commit actual credentials.

Public environment variables must never contain private API secrets.

Verify exact environment variable requirements against the SDK versions selected during implementation.

---

# 19. DEPLOYMENT ARCHITECTURE

| Component | Provider |
|---|---|
| Web application | Vercel |
| Database | Neon |
| ORM | Prisma |
| Authentication | Clerk |
| Media | Cloudinary |
| AI | Groq |
| Secondary AI | Gemini |
| Source control | GitHub |

## Environments

1. Local development.
2. Preview / staging.
3. Production.

Use separate credentials and databases where appropriate.

Run production migrations through a controlled deployment process.

---

# 20. DEVELOPMENT ROADMAP

## PHASE 0 — PRODUCT AND DESIGN

- Finalize product scope.
- Finalize MVP.
- Design central home.
- Design global navigation.
- Establish module-specific visual identities.
- Design each MVP module independently.
- Create responsive layouts.
- Define interactions.
- Approve designs.

**Exit condition:** Approved designs and interaction specifications for the initial release.

## PHASE 1 — TECHNICAL FOUNDATION

- Initialize Next.js.
- Configure TypeScript.
- Configure code quality tools.
- Set up Clerk.
- Create Neon PostgreSQL database.
- Configure Prisma.
- Establish initial schema.
- Configure Cloudinary.
- Establish API conventions.
- Configure deployment environments.

**Exit condition:** Secure, authenticated application deployed with working database integration.

## PHASE 2 — CORE LIFE MANAGEMENT

- User profile.
- Central Home.
- Tasks.
- Projects.
- Planner.
- Calendar.
- Habits.
- Goals.
- Notes.
- Notifications.
- Basic unified timeline.

**Exit condition:** User can manage everyday responsibilities.

## PHASE 3 — PERSONAL EXPRESSION

- Journal.
- Rich-text writing.
- Photo gallery.
- Albums.
- Memory timeline.
- Blog publishing.
- Privacy controls.

**Exit condition:** User can write, preserve and revisit personal memories.

## PHASE 4 — ENTERTAINMENT AND DISCOVERY

- TMDB integration.
- Watchlist.
- Viewing progress.
- Open Library integration.
- Reading Room.
- Music Room.
- Jamendo integration.
- YouTube embeds.
- Chill Zone.

**Exit condition:** User can discover and organize leisure activities.

## PHASE 5 — AI COMPANION

- AI provider abstraction.
- Groq integration.
- Gemini comparison.
- Structured outputs.
- Tool calling.
- Personal context retrieval.
- Privacy permissions.
- Confirmation workflows.
- AI task capture.
- AI planning.
- AI recommendations.
- Summaries and recaps.

**Exit condition:** AI can assist safely without taking uncontrolled actions.

## PHASE 6 — EXTENDED MODULES

- Travel.
- Places.
- Learning.
- Skills.
- Food.
- Recipes.
- Optional finance.
- Advanced timeline.
- Year in Review.

**Exit condition:** Extended modules are stable and useful.

## PHASE 7 — NATIVE MOBILE

- Create React Native + Expo application.
- Integrate Clerk mobile authentication.
- Reuse backend APIs.
- Implement mobile-specific navigation.
- Implement mobile-specific module experiences.
- Add push notifications.
- Add native media workflows.
- Add offline capabilities where useful.

**Exit condition:** A high-quality native companion application using the same backend.

---

# 21. DEFINITION OF DONE

A module is not complete merely because the page renders.

Every module must include:

- Approved design.
- Responsive layout.
- Core workflows.
- Loading state.
- Empty state.
- Error state.
- Success feedback.
- Server-side validation.
- Authentication and ownership checks.
- Accessibility review.
- Unit/integration/E2E tests as appropriate.
- Performance review.
- Privacy review.

---

# 22. OPEN DECISIONS

These decisions should be finalized at the appropriate stage rather than guessed now.

## Design

- Final central home layout.
- Navigation pattern.
- Individual module palettes.
- Typography for each experience.
- Light/dark theme availability per module.
- Responsive interaction patterns.
- Animation style.

## Frontend Technologies

- Component foundation.
- Animation library.
- Calendar implementation.
- Rich-text editor.
- Visualization libraries.
- State management.
- Virtualization.
- Optional 3D technologies.

## Backend

- Final Prisma schema.
- Recurrence implementation.
- Notification scheduler.
- Email provider.
- Background jobs.
- Monitoring.
- Backup and recovery.

## Integrations

- Verify TMDB terms.
- Verify Open Library limits.
- Verify YouTube embed policies.
- Verify Jamendo licensing.
- Reassess Spotify developer access.
- Compare Groq and Gemini.
- Choose production map provider.
- Verify recipe API production requirements.

## AI Evaluation

Test representative prompts for:

- Natural-language task creation.
- Goal breakdown.
- Daily schedule suggestions.
- Personal data search.
- Movie and book recommendations.
- Journal summarization.
- Safe action proposals.
- Confirmation and rejection flows.

Compare:

- Accuracy.
- Latency.
- Cost.
- Structured-output reliability.
- Tool-calling reliability.
- Context limits.
- Multimodal support.

---

# 23. IMMEDIATE NEXT STEPS

The project must proceed in the following order:

1. Finalize the central DAYSPACE home concept.
2. Finalize global navigation.
3. Design the central home in detail.
4. Select the first MVP destination after home.
5. Design that destination independently.
6. Repeat the process for each module.
7. Finalize frontend technologies based on the approved designs.
8. Finalize detailed database schemas.
9. Begin implementation phase by phase.

**Do not begin full-scale coding directly from this document.**

This document is the master product and architecture blueprint. The individual page designs, final data schemas and implementation tickets will become the detailed execution specification.

---

# 24. FINAL PRODUCT STATEMENT

DAYSPACE is not another productivity dashboard.

It is a personal digital space where:

- Planning feels focused.
- Writing feels intimate.
- Memories feel cinematic.
- Entertainment feels immersive.
- Music feels atmospheric.
- Reading feels peaceful.
- Growth feels rewarding.
- Exploration feels exciting.
- AI feels like a personal companion.

**Different activities. Different worlds. One DAYSPACE.**
