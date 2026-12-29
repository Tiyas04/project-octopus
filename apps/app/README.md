# `@dayspace/app` — DAYSPACE Mobile & Web (Expo / React Native)

Expo Router (`expo ~58.1.5`, React Native `0.89.1`) client sharing DTOs, MK-IV hardware design tokens, and a typed API client from `@dayspace/shared`. Connects directly to your `@dayspace/web` `/api/v1/*` backend with Clerk bearer tokens (`@clerk/clerk-expo` + `expo-secure-store`).

## Included (Daily Core MVP)
- **Auth (`/(auth)/sign-in`):** Clerk email/password sign-in, sign-up, and email verification code flow.
- **`DSK-01` Spatial Deck (`/(tabs)`):** Live OLED status bezel (`TKT`, `CAL`, `LOG`, `FOL`), `PRN-00` Quick Ticket Printer, inline task completion, and cartridge launchers.
- **`TKT-03` Tasks (`/(tabs)/tasks`):** Perforated ticket board with status filters, priority keys, create/complete/reopen/delete.
- **`CAL-02` Planner (`/(tabs)/planner`):** Schedule agenda with inline block plotter and color swatches.
- **`LOG-04` Growth (`/(tabs)/growth`):** OLED habit telemetry, 7-day punch-card keycaps, and milestone goal meters.
- **`FOL-05` Journal (`/(tabs)/journal`):** Private typewriter folio with mood keys, draft/seal actions, and archive drawer.

## Local Setup

1. Copy `.env.example` to `apps/app/.env` (gitignored):
   - `EXPO_PUBLIC_API_URL` (`http://localhost:3000` for web/iOS simulator, `http://10.0.2.2:3000` for Android emulator, or your deployed Vercel URL).
   - `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` (same key used in `@dayspace/web`).
2. Start the backend (`@dayspace/web`) if running locally:
   ```bash
   npm run dev:web
   ```
3. Start the app from the monorepo root:
   ```bash
   npm run dev:app
   ```
   Then press `w` (web), `a` (Android), `i` (iOS), or scan the QR code with Expo Go.
