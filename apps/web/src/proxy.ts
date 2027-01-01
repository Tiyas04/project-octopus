import { NextResponse } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/v1/health",
  "/brand/(.*)",
  "/artwork/(.*)",
  "/icon.svg",
]);

function readRuntimeEnv(name: string): string | undefined {
  const env = process.env;
  const val = env[name]?.trim();
  return val && val.length > 0 ? val : undefined;
}

function getAllowedOrigin(origin: string | null): string | null {
  if (!origin) return null;
  const normalized = origin.replace(/\/+$/, "");
  const appUrl = readRuntimeEnv("NEXT_PUBLIC_APP_URL")?.replace(/\/+$/, "");
  const extraOrigins = (readRuntimeEnv("CORS_ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  if (
    normalized.startsWith("http://localhost:") ||
    normalized.startsWith("http://127.0.0.1:") ||
    (appUrl && normalized === appUrl) ||
    extraOrigins.includes(normalized)
  ) {
    return origin;
  }
  return null;
}

function attachCorsHeaders(res: NextResponse, origin: string) {
  res.headers.set("Access-Control-Allow-Origin", origin);
  res.headers.set("Vary", "Origin");
  res.headers.set("Access-Control-Allow-Credentials", "true");
  res.headers.set("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
  return res;
}

export default clerkMiddleware(
  async (auth, request) => {
    const isApi = request.nextUrl.pathname.startsWith("/api/v1/");
    const allowedOrigin = isApi ? getAllowedOrigin(request.headers.get("origin")) : null;

    if (isApi && request.method === "OPTIONS" && allowedOrigin) {
      return attachCorsHeaders(new NextResponse(null, { status: 204 }), allowedOrigin);
    }

    if (!isPublicRoute(request)) {
      await auth.protect();
    }

    if (allowedOrigin) {
      return attachCorsHeaders(NextResponse.next(), allowedOrigin);
    }
  },
  () => ({
    publishableKey:
      readRuntimeEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY") ??
      readRuntimeEnv("CLERK_PUBLISHABLE_KEY"),
    signInUrl: readRuntimeEnv("NEXT_PUBLIC_CLERK_SIGN_IN_URL") ?? "/sign-in",
    signUpUrl: readRuntimeEnv("NEXT_PUBLIC_CLERK_SIGN_UP_URL") ?? "/sign-up",
  })
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
