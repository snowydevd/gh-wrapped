"use client";

import { type CSSProperties, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WrappedData } from "./data";
import { LiquidBackground } from "./LiquidBackground";
import { slides as allSlides } from "./slides";
import { Icon, Mark } from "./ui";

/**
 * Story player: one slide at a time inside a phone-sized frame. Next/prev by
 * the arrow buttons, tapping the right/left side, arrow keys, wheel or a
 * vertical swipe.
 */
export function Story({
  data,
  onSignOut,
}: {
  data: WrappedData;
  onSignOut?: () => void;
}): ReactNode {
  // Steps the data can't fill (no repos, no soulmate yet…) are skipped.
  const slides = useMemo(() => allSlides.filter((s) => s.when?.(data) ?? true), [data]);
  const [index, setIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const slide = slides[index];
  const last = slides.length - 1;

  const go = useCallback(
    (to: number) => setIndex(Math.max(0, Math.min(last, to))),
    [last],
  );
  const next = useCallback(() => setIndex((i) => Math.min(last, i + 1)), [last]);
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const restart = useCallback(() => setIndex(0), []);

  const share = useCallback(async () => {
    const url = window.location.href;
    const text = `My ${data.year} on GitHub, wrapped.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "GitHub Wrapped", text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setToast("Link copied");
    } catch {
      // User cancelled the share sheet.
    }
  }, [data.year]);

  const notify = useCallback((message: string) => setToast(message), []);

  const hashReady = useRef(false);

  // Deep link: /demo#3 opens the third step, and the hash follows navigation.
  useEffect(() => {
    const fromHash = (hash: string) => {
      const n = Number(hash.slice(1));
      if (hash && Number.isInteger(n) && n >= 1) go(n - 1);
    };
    const read = () => fromHash(window.location.hash);
    const raf = requestAnimationFrame(() => {
      read();
      hashReady.current = true;
    });
    window.addEventListener("hashchange", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", read);
    };
  }, [go]);

  useEffect(() => {
    // Leave the URL alone until the incoming hash has been applied.
    if (!hashReady.current) return;
    const url = index === 0 ? window.location.pathname : `#${index + 1}`;
    window.history.replaceState(null, "", url);
  }, [index]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (menuOpen) {
        if (e.key === "Escape") setMenuOpen(false);
        return;
      }
      if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, menuOpen]);

  // Wheel, throttled to one step per gesture.
  const wheelLock = useRef(0);
  const onWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now < wheelLock.current || Math.abs(e.deltaY) < 30) return;
    wheelLock.current = now + 700;
    if (e.deltaY > 0) next();
    else prev();
  };

  // Swipe
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
    if (Math.abs(dy) > Math.abs(dx)) (dy < 0 ? next : prev)();
    else (dx < 0 ? next : prev)();
  };

  // Tap zones: left third goes back, the rest goes forward. Taps on
  // interactive elements are left alone.
  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width / 3) prev();
    else if (index !== 0) next();
  };

  const accent = slide.accent;
  const light = slide.theme === "light";
  const progress = ((index + 1) / slides.length) * 100;

  return (
    <div
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-ink lg:py-8"
      // On the outer wrapper so the wheel also works outside the frame.
      onWheel={onWheel}
    >
      {/* Desktop backdrop: a faint, low-res copy of the step's liquid
          behind the frame, fading to black at the edges. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        <LiquidBackground
          scene={slide.scene}
          resolution={0.2}
          className="size-full opacity-[0.32]"
        />
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(85% 95% at 50% 50%, transparent 45%, #0b0b0cb3 100%)" }}
        />
      </div>

      <div className="relative w-full lg:w-auto">
      <section
        aria-roledescription="carousel"
        aria-label={`${data.year} GitHub Wrapped`}
        // Phones and tablets: full screen. Desktop: a 16:9 card that fits the
        // window. The frame is a size container so slides lay themselves out
        // from its width and height, not the viewport's.
        className="grain relative isolate h-dvh w-full overflow-hidden bg-ink [container-type:size] lg:aspect-video lg:h-auto lg:w-[min(1280px,calc(100vw-176px),calc((100dvh-64px)*16/9))] lg:rounded-[28px] lg:shadow-[0_40px_120px_#000c]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <LiquidBackground
          scene={slide.scene}
          className={`absolute inset-0 -z-20 size-full transition-opacity duration-700 ${slide.surface ? "opacity-0" : "opacity-100"}`}
        />
        {slide.surface ? (
          // Flat printed background; keyed so it fades in on every step.
          <div key={`${slide.id}-surface`} aria-hidden className="fade absolute inset-0 -z-10">
            {slide.surface()}
          </div>
        ) : (
          <div
            aria-hidden
            // The wide (two-column) layout can ask for its own veil.
            className="absolute inset-0 -z-10 [background:var(--veil)] @3xl:[background:var(--veil-wide)]"
            style={
              {
                "--veil": slide.veil,
                "--veil-wide": slide.veilWide ?? slide.veil,
              } as CSSProperties
            }
          />
        )}

        {/* Header */}
        <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between p-4">
          <div
            className={`${chrome(light)} flex h-10 items-center gap-2 rounded-xl border px-2.5 pr-3.5 text-[15px] font-medium transition-colors duration-700`}
            style={{ borderColor: `${accent}66` }}
          >
            <Mark size={22} fg={light ? "#ecebe4" : undefined} />
            <span style={{ color: light ? undefined : accent }} className="transition-colors duration-700">
              <span className={light ? "" : "text-white"}>GitHub</span> Wrapped
            </span>
          </div>
          <div className="flex gap-2">
            <HeaderButton light={light} accent={accent} label="Share" onClick={share}>
              <Icon name="share" className="size-[18px]" />
            </HeaderButton>
            <HeaderButton light={light} accent={accent} label="Menu" onClick={() => setMenuOpen(true)}>
              <Icon name="menu" className="size-[18px]" />
            </HeaderButton>
          </div>
        </header>

        {/* Slide */}
        <div
          key={slide.id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${slides.length}: ${slide.label}`}
          className="absolute inset-0 z-10"
          onClick={onTap}
        >
          {slide.render({ data, next, restart, share, notify })}
        </div>

        {/* Bottom nav */}
        {index > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between p-4 pb-5 lg:hidden">
            <NavButton light={light} accent={accent} label="Previous" onClick={prev}>
              <Icon name="up" className="size-[18px]" />
            </NavButton>
            {index < last && (
              <NavButton light={light} accent={accent} label="Next" onClick={next}>
                <Icon name="down" className="size-[18px]" />
              </NavButton>
            )}
          </div>
        )}
        <div className={`absolute inset-x-0 bottom-0 z-30 h-1 ${light ? "bg-ink/15" : "bg-white/10"}`} aria-hidden>
          <div
            className="h-full transition-[width,background] duration-700 ease-out"
            style={{ width: `${progress}%`, background: accent }}
          />
        </div>

        {/* Menu sheet */}
        {menuOpen && (
          <div
            className="absolute inset-0 z-50 flex flex-col bg-ink/85 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex justify-end">
              <HeaderButton accent={accent} label="Close menu" onClick={() => setMenuOpen(false)}>
                <Icon name="close" className="size-[18px]" />
              </HeaderButton>
            </div>
            <nav className="mt-6 flex flex-col gap-1">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    go(i);
                    setMenuOpen(false);
                  }}
                  className="headline flex items-baseline gap-4 rounded-xl px-3 py-2.5 text-left text-[26px] transition-colors hover:bg-white/5"
                  style={{ color: i === index ? accent : "#f2f1ec" }}
                >
                  <span className="w-6 font-mono text-[12px] font-normal tracking-normal text-white/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.label}
                </button>
              ))}
            </nav>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="mt-auto h-12 rounded-xl border border-white/20 text-[15px] font-medium text-white/80 transition-colors hover:bg-white/5"
              >
                Sign out
              </button>
            )}
          </div>
        )}

        {toast && (
          <div
            role="status"
            className="absolute bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink"
          >
            {toast}
          </div>
        )}
      </section>

      {/* Desktop scroll hint, outside the frame's top-right corner. */}
      <div
        aria-hidden
        className={`absolute left-full top-0 ml-5 hidden w-10 flex-col items-center gap-2 transition-opacity duration-500 lg:flex ${index === last ? "opacity-0" : "opacity-100"}`}
      >
        <span className="relative block h-[26px] w-4 rounded-full border-[1.5px] border-white/40">
          <span className="scroll-dot absolute left-[calc(50%-1.5px)] top-1 block h-1.5 w-[3px] rounded-full bg-white/70" />
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/40 [writing-mode:vertical-rl]">
          Scroll
        </span>
      </div>
      </div>
    </div>
  );
}

/** Translucent chrome for header pills and buttons, dark or paper. */
function chrome(light: boolean) {
  return light
    ? "bg-[#ecebe4]/85 backdrop-blur-md text-ink"
    : "glass text-white";
}

function HeaderButton({
  light = false,
  accent,
  label,
  onClick,
  children,
}: {
  light?: boolean;
  accent: string;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`${chrome(light)} grid size-10 place-items-center rounded-xl border transition-[border-color,transform] duration-700 hover:scale-105 active:scale-95`}
      style={{ borderColor: `${accent}66` }}
    >
      {children}
    </button>
  );
}

function NavButton({
  light = false,
  accent,
  label,
  onClick,
  children,
}: {
  light?: boolean;
  accent: string;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`${chrome(light)} pointer-events-auto grid size-10 place-items-center rounded-xl border transition-[border-color,color,transform] duration-700 hover:scale-105 active:scale-95`}
      style={{ borderColor: `${accent}99`, color: accent }}
    >
      {children}
    </button>
  );
}
