"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { LiquidBackground, palettes } from "./LiquidBackground";
import { d, Mark, Sparkle } from "./ui";

const scene = {
  palette: palettes.thermal,
  cut: 0.42,
  offset: [0.6, 0.2] as [number, number],
  zoom: 1.2,
  // Keep bright liquid behind the dark logotype.
  focus: 0.36,
};

/**
 * Signed-out screen: the 2026WRAPPED key art over the thermal liquid, a
 * caption card and the GitHub sign-in button. Sign-in logic stays in the
 * page; this only draws it.
 */
export function Landing({
  year,
  onContinue,
  busy = false,
  error,
  status,
  actions,
}: {
  year: number;
  onContinue?: () => void;
  busy?: boolean;
  error?: string | null;
  /** Progress line shown in place of the sign-in button, e.g. while generating. */
  status?: string;
  /** Extra buttons under the error, e.g. retry or sign out. */
  actions?: ReactNode;
}): ReactNode {
  return (
    <main className="grain relative isolate flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-6 py-16">
      <LiquidBackground scene={scene} className="absolute inset-0 -z-20 size-full" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(90% 55% at 50% 50%, transparent 0%, #0b0b0c55 60%, #0b0b0cdd 100%)",
        }}
      />

      <div className="reveal flex items-center gap-[0.06em] text-[clamp(64px,15vw,210px)]" style={d(0)}>
        <div className="logotype logotype-outline flex items-center gap-[0.06em]">
          {/* The glyph is cut out of the disc so the liquid shows through.
              The glow is a box-shadow, which paints only outside the disc. */}
          <span
            className="grid size-[0.86em] shrink-0 place-items-center rounded-full"
            style={{ boxShadow: "0 0 0.12em #5b45e8" }}
          >
            <Mark size="0.86em" cutout className="text-ink" />
          </span>
          <span>{year}</span>
          <span className="logotype-light">Wrapped</span>
        </div>
      </div>
      <p
        className="reveal logotype logotype-outline mt-1 text-[clamp(40px,8vw,110px)]"
        style={d(150)}
      >
        <span className="logotype-light">For </span>Developers
      </p>

      <div className="reveal relative mt-14" style={d(400)}>
        <Sparkle className="absolute -left-8 -top-8 size-7 text-lime" />
        <div className="gradient-frame px-6 py-3 text-center">
          <p className="headline text-[clamp(18px,2.4vw,24px)] leading-tight">
            Are you ready for your
            <br />
            GitHub Wrapped {year}?
          </p>
        </div>
      </div>

      {onContinue && (
        <button
          type="button"
          onClick={onContinue}
          disabled={busy}
          className="reveal chrome mt-10 flex h-14 items-center gap-3 rounded-full px-8 text-[17px] font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-95 disabled:opacity-60"
          style={d(600)}
        >
          <GithubGlyph />
          {busy ? "Opening GitHub…" : "Continue with GitHub"}
        </button>
      )}

      {status && !error && (
        <p
          role="status"
          className="reveal glass mt-10 flex h-12 items-center gap-3 rounded-full px-6 text-[15px] font-medium text-white"
          style={d(600)}
        >
          <span aria-hidden className="size-2 animate-pulse rounded-full bg-lime" />
          {status}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-full bg-ink/80 px-4 py-2 text-center text-[14px] font-medium text-rose">
          {error}
        </p>
      )}

      {actions && <div className="mt-5 flex flex-wrap justify-center gap-3">{actions}</div>}

      <Link
        href="/demo"
        className="reveal mt-6 text-[14px] font-medium text-white/70 underline decoration-white/30 underline-offset-4 hover:text-white"
        style={d(750)}
      >
        Preview with sample data
      </Link>
    </main>
  );
}

/** GitHub sign-in glyph for the provider button. */
function GithubGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-5" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}
