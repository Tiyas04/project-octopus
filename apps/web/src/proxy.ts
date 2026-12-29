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

export default clerkMiddleware(
  async (auth, request) => {
    if (!isPublicRoute(request)) {
      await auth.protect();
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
