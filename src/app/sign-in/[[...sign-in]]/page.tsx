import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F7F4EE]">
      <section className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 text-white">
        <img
          src="/artwork/home-horizon.svg"
          alt="DAYSPACE morning horizon"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/35 to-[#0F172A]/25" />
        <div className="relative flex items-center gap-3">
          <img src="/brand/dayspace-mark.svg" alt="DAYSPACE" className="h-10 w-10 rounded-xl shadow" />
          <span className="text-base font-bold tracking-[0.18em]">DAYSPACE</span>
        </div>
        <div className="relative max-w-md space-y-3">
          <h1 className="font-serif text-4xl font-medium leading-tight">
            Different activities. Different worlds. One private space.
          </h1>
          <p className="text-sm text-stone-200/90 leading-relaxed">
            Your tasks, journal, memories, reading shelf, watchlists, music, and personal archive belong solely to you.
          </p>
        </div>
      </section>

      <section className="flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
          <img src="/brand/dayspace-mark.svg" alt="DAYSPACE" className="h-9 w-9 rounded-xl" />
          <span className="text-sm font-bold tracking-[0.18em] text-slate-900">DAYSPACE</span>
        </div>
        <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-stone-200/60" />}>
          <SignIn />
        </Suspense>
      </section>
    </main>
  );
}
