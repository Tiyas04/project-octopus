import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="hw-chassis min-h-screen grid grid-cols-1 lg:grid-cols-12 p-3 sm:p-5 gap-4">
      <section className="hidden lg:flex lg:col-span-6 hw-module-dark p-8 flex-col justify-between text-[#ECEAE3]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="hw-led h-2.5 w-2.5"
              style={{ backgroundColor: "#2CE0A0", color: "#2CE0A0" }}
            />
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]">
              DAYSPACE // NEW UNIT
            </span>
          </div>
          <span className="hw-screw-dark" />
        </div>

        <div className="hw-lcd p-6 space-y-4 my-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#2CE0A0]">
            {"//"} INITIALIZE WORKSPACE
          </p>
          <h1
            className="text-4xl xl:text-5xl font-bold leading-[1.05] tracking-[-0.03em] text-[#F2FBF7]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Start with a clean,
            <br />
            private <span className="text-[#2CE0A0]">chassis.</span>
          </h1>
          <p className="font-mono text-xs text-[#7DA898] leading-relaxed max-w-md">
            Zero prefilled noise. Every ticket, journal page, frame, and playlist belongs exclusively to your account.
          </p>
          <div className="pt-2">
            <img
              src="/artwork/journal-desk.svg"
              alt="DAYSPACE writing desk"
              className="aspect-[16/9] w-full rounded-[6px] object-cover border border-white/10"
            />
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#8E8C84]">
          <span>AUTH // CLERK SECURED</span>
          <span>DB // NEON LAKEBASE</span>
        </div>
      </section>

      <section className="lg:col-span-6 hw-module flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="mb-6 flex items-center gap-2 lg:hidden">
          <span
            className="hw-led h-2.5 w-2.5"
            style={{ backgroundColor: "#2CE0A0", color: "#2CE0A0" }}
          />
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]">
            DAYSPACE // MK-IV
          </span>
        </div>
        <Suspense
          fallback={
            <div className="hw-well h-[460px] w-full max-w-[400px] animate-pulse" />
          }
        >
          <SignUp
            routing="path"
            path="/sign-up"
            fallback={
              <div className="hw-well flex h-[460px] w-full max-w-[400px] flex-col items-center justify-center gap-3 p-8 text-center">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#18191B]/20 border-t-[#2CE0A0]" />
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#18191B]">
                  Booting Sign-Up...
                </p>
                <p className="text-[11px] text-[#5A5851]">
                  If this takes more than a few seconds, check if an ad blocker is blocking Clerk scripts.
                </p>
              </div>
            }
          />
        </Suspense>
      </section>
    </main>
  );
}
