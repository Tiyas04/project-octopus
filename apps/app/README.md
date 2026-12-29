# `@dayspace/app`

Placeholder workspace reserved for the **DAYSPACE application** (e.g., Expo / React Native mobile app or Tauri / Electron desktop app), to be built subsequently.

It is already wired into the Turborepo monorepo and imports shared types and world definitions from `@dayspace/shared`.

## Commands

Run from the monorepo root:

```bash
npm run dev -- --filter=@dayspace/app
npm run build -- --filter=@dayspace/app
npm run typecheck -- --filter=@dayspace/app
```
