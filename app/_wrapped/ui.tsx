"use client";

import { type CSSProperties, type ReactNode, useEffect, useId, useState } from "react";

/** The commit timeline drawn on the disc, in one colour. */
function MarkGlyph({ color, disc }: { color: string; disc: string }) {
  return (
    <>
      <path d="M6 16h20" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="9" cy="16" r="2.6" fill={color} />
      <circle cx="16" cy="16" r="4.2" fill={disc} stroke={color} strokeWidth="2.4" />
      <circle cx="23" cy="16" r="2.6" fill={color} />
    </>
  );
}

/** Our own mark: a commit timeline on a disc (no third-party logos). */
export function Mark({
  size = 28,
  className,
  fg = "var(--ink)",
  cutout = false,
  style,
}: {
  size?: number | string;
  className?: string;
  style?: CSSProperties;
  /** Colour of the commit graph drawn on the disc. */
  fg?: string;
  /** Punch the glyph out of the disc so the background shows through. */
  cutout?: boolean;
}) {
  const maskId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden
      className={className}
      style={style}
    >
      {cutout ? (
        <>
          <mask id={maskId}>
            <circle cx="16" cy="16" r="16" fill="white" />
            <MarkGlyph color="black" disc="white" />
          </mask>
          <circle cx="16" cy="16" r="16" fill="currentColor" mask={`url(#${maskId})`} />
        </>
      ) : (
        <>
          <circle cx="16" cy="16" r="16" fill="currentColor" />
          <MarkGlyph color={fg} disc="currentColor" />
        </>
      )}
    </svg>
  );
}

/** "2026WRAPPED" logotype: heavy condensed italic, year bold + word light. */
export function Logotype({
  year,
  className,
  outline = false,
  mark = false,
  markFg,
  markCutout = false,
  sub,
}: {
  year: number;
  className?: string;
  outline?: boolean;
  mark?: boolean;
  markFg?: string;
  /** Cut the glyph out of the disc so the background shows through. */
  markCutout?: boolean;
  sub?: string;
}) {
  return (
    <div className={`logotype ${outline ? "logotype-outline" : ""} ${className ?? ""}`}>
      <div className="flex items-center gap-[0.08em]">
        {mark &&
          (markCutout ? (
            // Glow as a box-shadow: it paints only outside the disc, so the
            // cut-out glyph shows the real background, not the glow.
            <span
              className="mr-[0.06em] grid size-[0.82em] shrink-0 place-items-center rounded-full"
              style={{ boxShadow: "0 0 0.12em #5b45e8" }}
            >
              <Mark size="0.82em" cutout className="text-ink" />
            </span>
          ) : (
            <Mark size="0.82em" fg={markFg} className="mr-[0.06em] shrink-0" />
          ))}
        <span>{year}</span>
        <span className="logotype-light">Wrapped</span>
      </div>
      {sub && (
        <div className="flex gap-[0.08em]">
          <span className="logotype-light">For</span>
          <span>{sub}</span>
        </div>
      )}
    </div>
  );
}

/** Stagger helper for `.reveal` children. */
export function d(ms: number): CSSProperties {
  return { "--d": `${ms}ms` } as CSSProperties;
}

export function useCountUp(target: number, duration = 1400, delay = 250) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now + (reduced ? 0 : delay);
      const t = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, delay]);
  return value;
}

export const fmt = (n: number) => n.toLocaleString("en-US");

export function Sparkle({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} style={style}>
      <path
        fill="currentColor"
        d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"
      />
    </svg>
  );
}

export function Starburst({ className, style }: { className?: string; style?: CSSProperties }) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 === 0 ? 50 : 22;
    return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className} style={style}>
      <polygon points={pts} fill="currentColor" />
    </svg>
  );
}

type IconName = "share" | "menu" | "up" | "down" | "close" | "replay";

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    share: (
      <>
        <path d="M12 3v12" />
        <path d="m7 8 5-5 5 5" />
        <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16" />
        <path d="M4 12h16" />
        <path d="M4 17h16" />
      </>
    ),
    up: (
      <>
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </>
    ),
    down: (
      <>
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
      </>
    ),
    close: (
      <>
        <path d="M6 6l12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
    replay: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v5h5" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className ?? "size-5"}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

export function Avatar({
  name,
  url,
  className,
}: {
  name: string;
  url: string | null;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" className={`rounded-full object-cover ${className ?? ""}`} />;
  }
  return (
    <div
      aria-hidden
      className={`chrome-lilac grid place-items-center rounded-full headline text-violet ${className ?? ""}`}
    >
      {initials}
    </div>
  );
}
