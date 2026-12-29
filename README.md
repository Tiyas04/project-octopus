# DAYSPACE Monorepo (Turborepo)

DAYSPACE is organized as a **Turborepo** monorepo using npm workspaces.

## Structure

```text
├── apps/
│   ├── web/          # @dayspace/web — Next.js 16 website (active)
│   └── app/          # @dayspace/app — Placeholder workspace for the application (upcoming)
├── packages/
│   └── shared/       # @dayspace/shared — Shared TypeScript DTOs & world unit registry
├── neon.ts           # Neon project infrastructure config
├── hello.ts          # Neon serverless function source
└── turbo.json        # Turborepo task pipeline
```

## Commands

Run from the monorepo root:

```bash
# Develop everything (or just the website / app)
npm run dev
npm run dev:web
npm run dev:app

# Build, lint, and typecheck via Turborepo
npm run build
npm run build:web
npm run lint
npm run typecheck

# Start production website server
npm run start
```

## Environment Variables

- Keep secrets in `.env` (gitignored).
- `apps/web/.env` is also gitignored and holds the runtime env vars for `@dayspace/web` (copied from root `.env`).
- See `apps/web/.env.example` for the full list of supported keys.

## Vercel Deployment Note

When deploying `@dayspace/web` on Vercel, set **Root Directory** to `apps/web` (or let Vercel use Turborepo with `npx turbo run build --filter=@dayspace/web`).
