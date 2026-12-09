"use client";

import { SITE_HOST, useShareCard } from "./shareCard";
import { type CSSProperties, type ReactNode, type Ref, useRef } from "react";
import type { WrappedData } from "./data";
import { type LiquidScene, palettes } from "./LiquidBackground";
import { CornerStripes, Disc, flat, OpArt, RingBlock, Scribble } from "./patterns";
import {
  Avatar,
  d,
  fmt,
  Icon,
  Logotype,
  Mark,
  Sparkle,
  Starburst,
  useCountUp,
} from "./ui";

export type SlideContext = {
  data: WrappedData;
  next: () => void;
  restart: () => void;
  share: () => void;
  /** Shows a short toast. */
  notify: (message: string) => void;
};

export type SlideDef = {
  id: string;
  label: string;
  /** Liquid background for this step. */
  scene: LiquidScene;
  /** Darkening layer over the liquid so text stays readable. */
  veil: string;
  /** Veil for the wide two-column layout, when it needs a different one. */
  veilWide?: string;
  /** Accent for header pills, arrows and progress. */
  accent: string;
  /**
   * A flat printed background instead of the liquid one. When set, the
   * liquid fades out and the veil is skipped.
   */
  surface?: () => ReactNode;
  /** "light" switches header and nav chrome to dark-on-paper. */
  theme?: "dark" | "light";
  /** Show this step only when the data supports it. Default: always. */
  when?: (data: WrappedData) => boolean;
  render: (ctx: SlideContext) => ReactNode;
};

/* ------------------------------------------------------------------ */
/* 1. Cover                                                            */
/* ------------------------------------------------------------------ */

function Cover({ data, next }: SlideContext) {
  return (
    <div className="flex h-full flex-col items-center px-7 pb-24 pt-20 text-center @3xl:flex-row @3xl:gap-14 @3xl:px-20 @3xl:py-20 @3xl:text-left">
      <div className="reveal relative mt-4 w-full @3xl:mt-0 @3xl:w-auto @3xl:flex-1" style={d(0)}>
        <div className="float">
          <Logotype
            year={data.year}
            mark
            markCutout
            outline
            className="mx-auto w-fit text-[30cqw] @3xl:text-[min(15cqw,34cqh)] [&_.logotype-light]:hidden"
          />
        </div>
      </div>

      <div className="mt-auto flex flex-col items-center gap-3 text-lilac @3xl:mt-0 @3xl:max-w-[420px] @3xl:items-start">
        <p className="reveal text-[15px] font-medium" style={d(250)}>
          You pushed. The world merged.
        </p>
        <h1 className="reveal headline text-[34px] @3xl:text-[44px]" style={d(400)}>
          Here&rsquo;s a look at {data.user.name}&rsquo;s year on GitHub.
        </h1>
        <p className="reveal text-[15px] font-medium" style={d(550)}>
          Your {data.year} Wrapped is waiting.
        </p>
        <button
          type="button"
          onClick={next}
          className="reveal chrome mt-6 h-14 w-48 rounded-full text-[17px] font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-95"
          style={d(750)}
        >
          Open
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Contributions                                                    */
/* ------------------------------------------------------------------ */

function Contributions({ data, share }: SlideContext) {
  const c = data.contributions;
  const n = useCountUp(c.total);
  const perDay = (c.total / 365).toFixed(1);
  const parts = [
    { one: "commit", many: "commits", value: c.commits },
    { one: "pull request", many: "pull requests", value: c.pullRequests },
    { one: "review", many: "reviews", value: c.reviews },
    { one: "issue", many: "issues", value: c.issues },
  ]
    .filter((p) => p.value > 0)
    .map((p) => ({ label: p.value === 1 ? p.one : p.many, value: p.value }));
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white @3xl:grid @3xl:grid-cols-[auto_auto] @3xl:content-center @3xl:justify-center @3xl:justify-items-start @3xl:gap-x-14 @3xl:px-20 @3xl:text-left">
      <div
        className="reveal bignum text-[min(84px,22cqw)] text-lilac @3xl:row-span-5 @3xl:self-center @3xl:text-[min(150px,13cqw)]"
        style={{ ...d(100), textShadow: "4px 4px 0 #5b45e8" }}
      >
        {fmt(n)}
      </div>
      <p className="reveal mt-5 text-[16px] leading-snug text-white/90 @3xl:mt-0 @3xl:col-start-2 @3xl:text-[20px]" style={d(250)}>
        You made <b>{fmt(c.total)}</b> contributions.
        <br />
        That&rsquo;s <b>{perDay}</b> a day. Nice.
      </p>
      <ul className="mt-7 flex max-w-[320px] flex-wrap justify-center gap-2 @3xl:col-start-2 @3xl:mt-5 @3xl:justify-start @3xl:max-w-[380px]">
        {parts.map((p, i) => (
          <li
            key={p.label}
            className="reveal rounded-full border border-white/25 px-3 py-1.5 text-[13px] text-white/80"
            style={d(450 + i * 80)}
          >
            <b className="text-white">{fmt(p.value)}</b> {p.label}
          </li>
        ))}
      </ul>
      {c.topPercent !== undefined && (
        <p className="reveal mt-5 text-[13px] text-white/60 @3xl:col-start-2" style={d(800)}>
          That puts you in the top {c.topPercent}% of developers.
        </p>
      )}
      <button
        type="button"
        onClick={share}
        className="reveal mt-7 h-10 rounded-full bg-white px-5 text-[14px] font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-95 @3xl:col-start-2 @3xl:mt-6"
        style={d(950)}
      >
        Share this story
      </button>
    </div>
  );
}

function ContributionsSurface() {
  return (
    <div className="absolute inset-0" style={{ background: flat.charcoal }}>
      <Scribble className="absolute inset-x-0 top-14 h-44 w-full" />
      <Scribble variant={2} className="absolute inset-x-0 top-36 h-32 w-full opacity-40" />
      <CornerStripes
        corner="0% 0%"
        className="absolute bottom-0 right-0 h-[22%] w-[62%] rounded-tl-[3px] @3xl:h-[34%] @3xl:w-[24%]"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Languages donut                                                  */
/* ------------------------------------------------------------------ */

const LANG_COLORS = ["url(#lang-top)", "#7d84ff", "#5b45e8", "#cdf564", "#ff5c8a"];
const LANG_SWATCH = ["#ffc562", "#7d84ff", "#5b45e8", "#cdf564", "#ff5c8a"];

function Languages({ data }: SlideContext) {
  const langs = data.languages.slice(0, 5);
  const top = langs[0];
  const pct = useCountUp(top.percent, 1200, 400);
  const R = 120;
  const C = 2 * Math.PI * R;
  const STROKE = 36;
  // Each segment starts this far back, tucked under the end of the one before.
  const TUCK = STROKE * 0.9;
  const offsets = langs.map((_, i) =>
    langs.slice(0, i).reduce((sum, l) => sum + (l.percent / 100) * C, 0),
  );
  // Draw last-to-first so every segment sits on top of the one after it.
  const drawOrder = langs.map((_, i) => i).reverse();
  return (
    <div className="flex h-full flex-col items-center px-6 pb-24 pt-24 text-center text-lilac @3xl:grid @3xl:grid-cols-[minmax(0,420px)_auto] @3xl:grid-rows-[1fr_auto_auto_1fr] @3xl:justify-center @3xl:gap-x-20 @3xl:px-20 @3xl:py-20 @3xl:text-left">
      <h2 className="reveal headline text-[26px] @3xl:col-start-1 @3xl:row-start-2 @3xl:text-[40px]" style={d(0)}>
        Here&rsquo;s how your code showed up in {data.year}:
      </h2>

      <div className="reveal relative mt-8 aspect-square w-full max-w-[300px] @3xl:col-start-2 @3xl:row-span-4 @3xl:row-start-1 @3xl:mt-0 @3xl:w-[min(340px,60cqh)] @3xl:self-center" style={d(200)}>
        <svg viewBox="0 0 300 300" className="size-full -rotate-90 overflow-visible">
          <defs>
            <linearGradient id="lang-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#cfeee6" />
              <stop offset="55%" stopColor="#ffc562" />
              <stop offset="100%" stopColor="#ffb347" />
            </linearGradient>
            {/* Short, dark contact shadow so each overlap reads as a layer. */}
            <filter id="tuck" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#0b0b0c" floodOpacity="0.55" />
            </filter>
          </defs>
          <circle cx="150" cy="150" r={R} fill="none" stroke="#ffffff0d" strokeWidth={STROKE} />
          {drawOrder.map((i) => {
            const l = langs[i];
            const tuck = i === 0 ? 0 : TUCK;
            const seg = (l.percent / 100) * C + tuck;
            return (
              <circle
                key={l.name}
                cx="150"
                cy="150"
                r={R}
                fill="none"
                stroke={LANG_COLORS[i]}
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={`${seg} ${C - seg}`}
                strokeDashoffset={-(offsets[i] - tuck)}
                filter="url(#tuck)"
                className="fade"
                style={d(400 + i * 140)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <div className="bignum text-[64px] text-lilac">{pct}%</div>
          <div className="headline text-[18px]">{top.name}</div>
        </div>
      </div>

      <ul className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[13px] font-medium @3xl:col-start-1 @3xl:row-start-3 @3xl:mt-6 @3xl:justify-start @3xl:text-[15px]">
        {langs.map((l, i) => (
          <li key={l.name} className="reveal flex items-center gap-1.5" style={d(900 + i * 80)}>
            <span className="size-3 rounded-full" style={{ background: LANG_SWATCH[i] }} />
            {l.name}
            <span className="text-lilac/60">{l.percent}%</span>
          </li>
        ))}
      </ul>

      <p className="reveal mt-auto text-[14px] text-lilac/85 @3xl:col-start-1 @3xl:row-start-4 @3xl:mt-6 @3xl:self-start" style={d(1300)}>
        Don&rsquo;t forget: more languages means more ways to ship.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Top repos                                                        */
/* ------------------------------------------------------------------ */

const REPO_SIZES = [40, 33, 27, 36, 30];

function TopRepos({ data }: SlideContext) {
  const repos = data.topRepos.slice(0, 5);
  return (
    <div className="flex h-full flex-col px-6 pb-24 pt-24 text-ink @3xl:grid @3xl:grid-cols-[auto_minmax(0,1fr)] @3xl:grid-rows-[1fr_auto_auto_1fr] @3xl:gap-x-16 @3xl:pl-20 @3xl:pr-[18%] @3xl:py-20">
      <h2 className="reveal headline text-center text-[24px] @3xl:row-start-2 @3xl:text-left @3xl:text-[52px] @3xl:max-w-[260px]" style={d(0)}>
        Your Top Repos
      </h2>

      <ol className="mt-8 flex flex-col gap-3 @3xl:col-start-2 @3xl:row-span-4 @3xl:row-start-1 @3xl:mt-0 @3xl:self-center">
        {repos.map((r, i) => (
          <li key={r.name} className="reveal flex items-center gap-3" style={d(200 + i * 110)}>
            <span className="w-4 shrink-0 text-[15px] font-bold">{i + 1}</span>
            <span
              className="headline min-w-0 truncate bg-ink px-2 pb-1 pt-0.5 leading-none text-[#ecebe4]"
              style={{ fontSize: `min(${REPO_SIZES[i]}px, ${REPO_SIZES[i] / 4}cqw)` }}
            >
              {r.name}
            </span>
            <span className="ml-auto shrink-0 text-[11px] tabular-nums text-ink/60">
              {fmt(r.commits)}
            </span>
          </li>
        ))}
      </ol>

      <p
        className="reveal mt-auto flex items-center gap-2 self-center rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-[#ecebe4] @3xl:row-start-3 @3xl:mt-6 @3xl:self-start @3xl:justify-self-start"
        style={d(900)}
      >
        <Sparkle className="size-4 text-[#f5333f]" />
        <span>
          <b>{fmt(data.stars.received)} stars</b> landed on your repos
        </span>
      </p>
    </div>
  );
}

const DISCS: { x: string; y: string; red: boolean }[] = [
  { x: "80%", y: "60%", red: false },
  { x: "66%", y: "64%", red: true },
  { x: "88%", y: "68%", red: true },
  { x: "74%", y: "72%", red: false },
  { x: "58%", y: "75%", red: true },
  { x: "85%", y: "78%", red: false },
];

function ReposSurface() {
  return (
    <div className="absolute inset-0" style={{ background: flat.paper }}>
      <div className="absolute inset-0 @3xl:left-auto @3xl:right-[4%] @3xl:w-[12%]">
      {DISCS.map((p, i) => (
        <Disc
          key={i}
          color={p.red ? flat.red : "#1a1a1a"}
          shade={p.red ? flat.redDark : "#000"}
          className="fade"
          style={{ left: p.x, top: p.y, "--d": `${300 + i * 70}ms` } as CSSProperties}
        />
      ))}
      </div>
      <Scribble color="#111" variant={1} className="absolute inset-x-0 bottom-24 h-28 w-full" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Rhythm                                                           */
/* ------------------------------------------------------------------ */

function hourLabel(h: number) {
  const suffix = h < 12 ? "AM" : "PM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh} ${suffix}`;
}

function Rhythm({ data }: SlideContext) {
  const r = data.rhythm;
  const max = Math.max(...r.byHour);
  const night = r.peakHour >= 20 || r.peakHour < 5;
  return (
    <div className="flex h-full flex-col px-6 pb-24 pt-24 text-center text-[#ffd9e4] @3xl:grid @3xl:grid-cols-[auto_minmax(0,1fr)] @3xl:grid-rows-[1fr_auto_auto_auto_auto_1fr] @3xl:gap-x-16 @3xl:px-20 @3xl:py-20 @3xl:text-left">
      <p className="reveal text-[15px] font-medium @3xl:row-start-2" style={d(0)}>
        Your keyboard was loudest at
      </p>
      <div className="reveal bignum mt-3 text-[96px] text-peach drop-shadow-[0_0_30px_#ffc56266] @3xl:row-start-3 @3xl:text-[120px]" style={d(150)}>
        {hourLabel(r.peakHour)}
      </div>
      <p className="reveal mx-auto mt-3 rounded-full bg-rose px-4 py-1.5 text-[13px] font-semibold text-ink @3xl:row-start-4 @3xl:mx-0 @3xl:justify-self-start" style={d(300)}>
        {night ? "Certified night owl" : "Daylight shipper"}
      </p>

      <div className="mt-auto @3xl:col-start-2 @3xl:row-span-6 @3xl:row-start-1 @3xl:mt-0 @3xl:self-center">
        <div className="flex h-40 items-end gap-[3px] @3xl:h-[min(260px,45cqh)]">
          {r.byHour.map((v, h) => (
            <div
              key={h}
              className="grow-y flex-1 rounded-t-[3px]"
              style={{
                ...d(400 + h * 30),
                height: `${Math.max(3, (v / max) * 100)}%`,
                background:
                  h === r.peakHour
                    ? "linear-gradient(180deg,#fff4d6,#ffc562)"
                    : "linear-gradient(180deg,#ff5c8a,#6b3df0)",
                boxShadow: h === r.peakHour ? "0 0 18px #ffc562" : undefined,
              }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-white/50">
          <span>12 AM</span>
          <span>6 AM</span>
          <span>12 PM</span>
          <span>6 PM</span>
          <span>11 PM</span>
        </div>
      </div>

      <p className="reveal mt-8 text-[15px] leading-snug @3xl:row-start-5 @3xl:mt-6 @3xl:max-w-[300px]" style={d(1200)}>
        <span className="font-semibold text-peach">{r.busiestWeekday}s</span> were your day. On{" "}
        <span className="font-semibold text-peach">{r.busiestDay.date}</span> you made{" "}
        {r.busiestDay.count} contributions.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Streak                                                           */
/* ------------------------------------------------------------------ */

const LEVEL = ["#11111114", "#f5333f45", "#f5333f85", "#f5333fc4", "#f5333f"];

function Streak({ data }: SlideContext) {
  const s = data.streak;
  const n = useCountUp(s.longest, 1100);
  return (
    <div className="flex h-full flex-col items-center px-6 pb-20 pt-24 text-center text-ink @3xl:grid @3xl:grid-cols-[auto_minmax(0,1fr)] @3xl:grid-rows-[1fr_auto_auto_auto_auto_1fr] @3xl:justify-items-center @3xl:gap-x-14 @3xl:px-20 @3xl:py-20">
      <p className="@3xl:row-start-2 reveal rounded-full bg-ink px-4 py-1.5 text-[13px] font-semibold text-[#ecebe4]" style={d(0)}>
        You didn&rsquo;t break the chain for
      </p>
      <div
        className="reveal bignum mt-1 text-[min(190px,48cqw)] @3xl:row-start-3 @3xl:text-[min(200px,34cqh)]"
        style={{
          ...d(100),
          color: flat.red,
          WebkitTextStroke: "12px #111",
          paintOrder: "stroke fill",
          rotate: "-5deg",
        }}
      >
        {n}
      </div>
      <p className="reveal headline -mt-1 bg-ink px-3 pb-1.5 pt-1 text-[26px] text-[#ecebe4] @3xl:row-start-4" style={d(250)}>
        days in a row
      </p>
      <p
        className="reveal mt-3 rounded-full border-2 border-ink bg-[#ecebe4] px-3 py-1 text-[13px] font-semibold @3xl:row-start-5"
        style={d(350)}
      >
        {s.from} → {s.to}
      </p>

      <div className="reveal mt-auto w-full rounded-xl border-2 border-ink bg-[#ecebe4] p-3 @3xl:col-start-2 @3xl:row-span-6 @3xl:row-start-1 @3xl:mt-0 @3xl:self-center @3xl:p-4" style={d(500)}>
        <div
          className="grid gap-[2px]"
          style={{ gridTemplateColumns: `repeat(${s.calendar.length}, minmax(0, 1fr))` }}
        >
          {s.calendar.map((week, w) => (
            <div key={w} className="grid gap-[2px]">
              {week.map((lvl, day) => (
                <div
                  key={day}
                  className="fade aspect-square rounded-[1.5px]"
                  style={{ ...d(600 + w * 14), background: LEVEL[lvl] }}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] font-medium text-ink/60">
          <span>Jan</span>
          <span>Apr</span>
          <span>Jul</span>
          <span>Oct</span>
          <span>Dec</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Archetype                                                        */
/* ------------------------------------------------------------------ */

function Archetype({ data }: SlideContext) {
  const a = data.archetype;
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center @3xl:grid @3xl:grid-cols-[minmax(0,400px)_minmax(0,340px)] @3xl:grid-rows-[1fr_auto_auto_1fr] @3xl:content-center @3xl:justify-center @3xl:gap-x-16 @3xl:px-20 @3xl:text-left">
      <p className="reveal text-[15px] font-medium text-white/85 @3xl:col-start-2 @3xl:row-start-2 @3xl:text-[17px]" style={d(0)}>
        Your developer archetype is…
      </p>

      <div className="reveal relative mt-10 w-full max-w-[340px] @3xl:col-start-1 @3xl:row-span-4 @3xl:row-start-1 @3xl:mt-0 @3xl:max-w-[400px] @3xl:self-center" style={d(200)}>
        <Starburst className="spin-slow absolute -left-6 -top-10 size-24 text-lime" />
        <div className="float chrome-lilac relative rounded-[50%] px-8 py-12">
          <p
            className="headline text-[32px] leading-[0.95] text-[#2a1bd6]"
            style={{ WebkitTextStroke: "1px #fff", textShadow: "0 0 0 #fff, 0 3px 0 #ffffff" }}
          >
            {a.title}
          </p>
        </div>
        <div className="chrome-lilac absolute -bottom-3 right-4 grid size-12 place-items-center rounded-full">
          <Mark size={22} className="text-[#2a1bd6]" />
        </div>
        <Sparkle className="absolute -right-2 top-4 size-6 text-white" />
      </div>

      <div className="reveal gradient-frame mt-14 max-w-[320px] px-5 py-4 @3xl:col-start-2 @3xl:row-start-3 @3xl:mt-5" style={d(600)}>
        <p className="text-[15px] font-semibold leading-snug">{a.description}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Dev soulmate                                                     */
/* ------------------------------------------------------------------ */

function Soulmate({ data, share }: SlideContext) {
  const m = data.soulmate;
  const pct = useCountUp(m?.match ?? 0, 1100, 1000);
  if (!m) return null;
  const initials = m.name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2);
  return (
    <div className="flex h-full flex-col items-center px-6 pb-20 pt-24 text-center text-white [@container(max-width:767px)_and_(max-height:700px)]:pt-20 @3xl:grid @3xl:grid-cols-[auto_minmax(0,360px)] @3xl:grid-rows-[1fr_auto_auto_auto_auto_auto_1fr] @3xl:justify-center @3xl:justify-items-start @3xl:gap-x-20 @3xl:px-20 @3xl:py-20 @3xl:text-left">
      <div className="reveal relative w-[64%] max-w-[250px] [@container(max-width:767px)_and_(max-height:700px)]:w-[46%] @3xl:row-span-7 @3xl:row-start-1 @3xl:w-[min(300px,52cqh)] @3xl:max-w-none @3xl:self-center" style={d(0)}>
        {/* The "photo": two developers merging into one branch. */}
        <div
          className="relative flex aspect-square items-center justify-center gap-[10%] overflow-hidden rounded-[3px] shadow-[0_20px_50px_#0008]"
          style={{
            background:
              "radial-gradient(70% 60% at 25% 20%, #ffffffaa, transparent 60%), linear-gradient(135deg, #a9a3ff 0%, #ff5c8a 55%, #ffc562 100%)",
          }}
        >
          <div className="slide-from-left w-[36%]" style={d(300)}>
            <Avatar name={data.user.name} url={data.user.avatarUrl} className="aspect-square w-full text-[26px]" />
          </div>
          <div className="slide-from-right w-[36%]" style={d(300)}>
            <div
              className="grid aspect-square w-full place-items-center rounded-full"
              style={{
                background:
                  "radial-gradient(80% 70% at 30% 20%, #ffffffee 0%, transparent 45%), linear-gradient(130deg, #ffe0ea 0%, #ff5c8a 40%, #fff1d6 60%, #ffc562 100%)",
                boxShadow: "inset 0 2px 0 #fff, 0 0 0 3px #262626",
              }}
            >
              {m.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.avatarUrl} alt="" className="size-full rounded-full object-cover" />
              ) : (
                <span className="headline text-[26px] text-[#b3123f]">{initials}</span>
              )}
            </div>
          </div>
          <div
            className="pop absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#262626] text-white"
            style={d(800)}
          >
            <MergeIcon />
          </div>
        </div>
        <div
          className="pop absolute -bottom-6 -right-8 grid size-24 rotate-[-10deg] place-content-center rounded-full text-white shadow-[0_8px_0_#9c1219] [@container(max-width:767px)_and_(max-height:700px)]:size-20"
          style={{ ...d(1000), background: flat.red }}
        >
          <span className="bignum text-[30px] [@container(max-width:767px)_and_(max-height:700px)]:text-[24px]">{pct}%</span>
          <span className="whitespace-nowrap text-[11px] font-semibold uppercase">match</span>
        </div>
      </div>

      <h2 className="reveal headline mt-10 text-[30px] [@container(max-width:767px)_and_(max-height:700px)]:mt-9 [@container(max-width:767px)_and_(max-height:700px)]:text-[26px] @3xl:col-start-2 @3xl:row-start-2 @3xl:mt-0 @3xl:text-[44px]" style={d(500)}>
        Your dev soulmate
      </h2>
      <p className="reveal mt-1 text-[17px] text-white/90 @3xl:col-start-2 @3xl:row-start-3 @3xl:text-[20px]" style={d(600)}>
        {m.name} <span className="text-white/50">@{m.login}</span>
      </p>
      <p className="reveal mt-3 max-w-[300px] text-[14px] leading-snug text-white/75 [@container(max-width:767px)_and_(max-height:700px)]:hidden @3xl:col-start-2 @3xl:row-start-4 @3xl:text-[15px]" style={d(700)}>
        {m.tagline}
      </p>
      <ul className="mt-4 flex max-w-[330px] flex-wrap justify-center gap-1.5 @3xl:col-start-2 @3xl:row-start-5 @3xl:justify-start">
        {m.shared.slice(0, 4).map((s, i) => (
          <li
            key={s.label}
            title={s.detail}
            className="reveal rounded-full border border-white/25 px-2.5 py-1 text-[12px] text-white/85"
            style={d(850 + i * 80)}
          >
            {s.label}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={share}
        className="reveal mt-auto h-10 shrink-0 rounded-full bg-white px-5 text-[14px] font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-95 @3xl:col-start-2 @3xl:row-start-6 @3xl:mt-6"
        style={d(1200)}
      >
        Share this story
      </button>
    </div>
  );
}

function SoulmateSurface() {
  return (
    <div className="absolute inset-0" style={{ background: flat.charcoal }}>
      <RingBlock className="absolute -right-16 top-16 size-60 opacity-90 [@container(max-width:767px)_and_(max-height:700px)]:-right-14 [@container(max-width:767px)_and_(max-height:700px)]:top-12 [@container(max-width:767px)_and_(max-height:700px)]:size-40 @3xl:right-auto @3xl:left-[6%] @3xl:top-[8%] @3xl:size-[min(420px,70cqh)]" />
      <Scribble variant={1} className="absolute inset-x-0 top-20 h-40 w-full" />
      <Scribble variant={2} className="absolute inset-x-0 bottom-28 h-32 w-full opacity-50" />
    </div>
  );
}

function MergeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="5" r="2.2" />
      <circle cx="6" cy="19" r="2.2" />
      <circle cx="18" cy="12" r="2.2" />
      <path d="M6 7.2v9.6" />
      <path d="M6 7.2c0 4.8 5 4.8 9.8 4.8" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Summary poster                                                   */
/* ------------------------------------------------------------------ */

/**
 * The shareable summary card. The Summary step shows it; the Outro keeps an
 * off-screen copy so its Share button can export the same image.
 */
function SummaryCard({ data, ref }: { data: WrappedData; ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      className="reveal relative w-full max-w-[360px] overflow-hidden rounded-[6px] p-4 text-ink shadow-[0_30px_80px_#000a] @3xl:grid @3xl:max-w-[min(720px,90cqw)] @3xl:grid-cols-[auto_1fr] @3xl:grid-rows-[1fr_auto] @3xl:gap-x-6 @3xl:p-5"
      style={{
        ...d(0),
        background: "#d9ecff",
      }}
    >
      {/* Swirl stripes */}
      <div
        aria-hidden
        className="absolute -right-24 -top-24 size-80 rounded-full opacity-90"
        style={{
          background:
            "repeating-radial-gradient(circle, #3b82f6 0 10px, #ffffff 10px 18px, #cdf564 18px 30px, #ffffff 30px 38px)",
        }}
      />
      <div
        aria-hidden
        className="absolute -bottom-28 -left-20 size-72 rounded-full opacity-80"
        style={{
          background:
            "repeating-radial-gradient(circle, #cdf564 0 12px, #d9ecff 12px 20px, #3b82f6 20px 28px, #d9ecff 28px 36px)",
        }}
      />
      <Sparkle className="absolute right-6 top-[56%] size-5 text-[#3b82f6]" />
      <Sparkle className="absolute left-[46%] top-[47%] size-4 text-[#3b82f6]" />

      <div className="relative flex gap-3 @3xl:row-span-2 @3xl:w-[min(340px,48cqh)]">
        <div
          className="logotype shrink-0 text-[64px] text-transparent [writing-mode:vertical-rl] rotate-180"
          style={{ WebkitTextStroke: "2px #5e8a1f", color: "#cdf564" }}
        >
          {data.year}
        </div>
        <div className="relative aspect-square flex-1 overflow-hidden rounded-[4px] bg-ink">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 50% at 30% 35%, #ffc562 0%, #cfeee6 30%, #5e8a1f 48%, #5b45e8 60%, transparent 72%), radial-gradient(50% 45% at 75% 75%, #ffc562 0%, #cfeee6 28%, #5e8a1f 46%, #5b45e8 58%, transparent 70%), #0b0b0c",
              filter: "blur(2px)",
            }}
          />
          <div className="absolute inset-0 grid place-items-center">
            <Avatar
              name={data.user.name}
              url={data.user.avatarUrl}
              className="aspect-square w-[66%] text-[clamp(28px,9cqw,56px)] shadow-[0_8px_30px_#0008]"
            />
          </div>
        </div>
      </div>

      <div className="relative mt-4 grid grid-cols-2 gap-3 rounded-[4px] bg-[#d9ecff]/85 p-1 backdrop-blur-sm @3xl:mt-0 @3xl:self-center @3xl:gap-x-6 @3xl:gap-y-4">
        <div>
          <p className="text-[11px] font-medium">Top Languages</p>
          <ol className="mt-1 space-y-0.5">
            {data.languages.slice(0, 5).map((l, i) => (
              <li key={l.name} className="flex gap-2 text-[14px] font-semibold leading-tight">
                <span className="text-[#5e8a1f]">{i + 1}</span>
                <span className="truncate">{l.name}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="text-[11px] font-medium">Top Repos</p>
          <ol className="mt-1 space-y-0.5">
            {data.topRepos.slice(0, 5).map((r, i) => (
              <li key={r.name} className="flex gap-2 text-[14px] font-semibold leading-tight">
                <span className="text-[#5e8a1f]">{i + 1}</span>
                <span className="truncate">{r.name}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="text-[11px] font-medium">Contributions</p>
          <p className="bignum text-[26px]">{fmt(data.contributions.total)}</p>
        </div>
        <div>
          <p className="text-[11px] font-medium">Top Language</p>
          <p className="headline text-[24px]">{data.languages[0]?.name}</p>
        </div>
      </div>

      <div className="relative mt-3 flex items-center justify-between @3xl:mt-4 @3xl:self-end">
        <Mark size={26} fg="#d9ecff" className="text-ink" />
        <p className="headline text-[13px] uppercase tracking-tight">{SITE_HOST}</p>
      </div>
    </div>
  );
}

function Summary({ data, notify }: SlideContext) {
  const card = useRef<HTMLDivElement>(null);
  const shareCard = useShareCard(card, { year: data.year, notify });
  return (
    <div className="flex h-full flex-col items-center justify-center px-5 pb-20 pt-20 @3xl:pb-16 @3xl:pt-16">
      <SummaryCard data={data} ref={card} />

      <button
        type="button"
        onClick={() => void shareCard()}
        className="reveal mt-6 flex h-11 items-center gap-2 rounded-xl bg-lime px-5 text-[14px] font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-95"
        style={d(500)}
      >
        <Icon name="share" className="size-4" />
        Share this card
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 10. Outro                                                           */
/* ------------------------------------------------------------------ */

function Outro({ data, restart, notify }: SlideContext) {
  const card = useRef<HTMLDivElement>(null);
  const shareCard = useShareCard(card, { year: data.year, notify });
  return (
    <div className="relative flex h-full flex-col items-center justify-center px-8 text-center text-lime">
      {/* Off-screen copy of the summary card, laid out exactly like on the
          Summary step (same frame), only to export it as the share image. */}
      <div
        aria-hidden
        inert
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 pb-20 pt-20 text-left @3xl:pb-16 @3xl:pt-16"
        style={{ transform: "translateX(-300%)" }}
      >
        <SummaryCard data={data} ref={card} />
      </div>

      <h2 className="reveal headline text-[38px] @3xl:max-w-[760px] @3xl:text-[60px]" style={d(0)}>
        Congrats on another great year, {data.user.name}
      </h2>
      <p className="reveal mt-4 text-[15px] font-medium text-lime/90 @3xl:text-[18px]" style={d(200)}>
        Can&rsquo;t wait to see what you ship in {data.year + 1}.
      </p>
      <div className="reveal mt-8 flex gap-3" style={d(400)}>
        <button
          type="button"
          onClick={() => void shareCard()}
          className="flex h-11 items-center gap-2 rounded-xl bg-lime px-5 text-[14px] font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-95"
        >
          <Icon name="share" className="size-4" />
          Share
        </button>
        <button
          type="button"
          onClick={restart}
          className="flex h-11 items-center gap-2 rounded-xl border border-lime/60 px-5 text-[14px] font-semibold text-lime transition-colors hover:bg-lime/10"
        >
          <Icon name="replay" className="size-4" />
          Replay
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const center = "radial-gradient(70% 45% at 50% 50%, #0b0b0ce6 0%, #0b0b0c99 55%, transparent 100%)";

export const slides: SlideDef[] = [
  {
    id: "cover",
    label: "Intro",
    // Bright liquid behind the logo (its glyph is cut out), dark behind text:
    // text sits below the logo on phones and to its right on wide frames.
    scene: {
      palette: palettes.lilac,
      cut: 0.34,
      offset: [0, 0.4],
      zoom: 1.6,
      focus: 0.32,
      focusAt: [0.5, 0.16],
      focusAtWide: [0.28, 0.5],
    },
    veil: "linear-gradient(180deg, transparent 0%, transparent 22%, #16132ab3 42%, #16132af2 60%, #16132acc 85%, #16132a80 100%)",
    veilWide: "linear-gradient(90deg, transparent 0%, transparent 38%, #16132ab3 55%, #16132af2 75%, #16132acc 100%)",
    accent: "#a9a3ff",
    render: (ctx) => <Cover {...ctx} />,
  },
  {
    id: "contributions",
    label: "Contributions",
    scene: { palette: palettes.thermal, cut: 0.5, offset: [1.5, -1.2], zoom: 1.4 },
    veil: center,
    accent: "#a9a3ff",
    surface: () => <ContributionsSurface />,
    render: (ctx) => <Contributions {...ctx} />,
  },
  {
    id: "languages",
    label: "Languages",
    // Negative focus: the liquid flows around the edges, the centre stays
    // dark so the headline and the donut keep their contrast.
    scene: { palette: palettes.lilac, cut: 0.34, offset: [-1.2, 0.8], zoom: 1.3, focus: -0.42 },
    veil: "radial-gradient(70% 60% at 50% 50%, #16132a99 0%, #16132a33 70%, transparent 100%)",
    accent: "#a9a3ff",
    when: (data) => data.languages.length > 0,
    render: (ctx) => <Languages {...ctx} />,
  },
  {
    id: "repos",
    label: "Top repos",
    scene: { palette: palettes.thermal, cut: 0.34, offset: [3.0, 2.0], zoom: 1.8 },
    veil: "linear-gradient(90deg,#0b0b0cf2 0%,#0b0b0cd9 60%,#0b0b0c80 100%)",
    accent: "#111111",
    theme: "light",
    surface: () => <ReposSurface />,
    when: (data) => data.topRepos.length > 0,
    render: (ctx) => <TopRepos {...ctx} />,
  },
  {
    id: "rhythm",
    label: "Rhythm",
    scene: { palette: palettes.sunset, cut: 0.38, offset: [-2.0, -2.5], zoom: 1.5 },
    veil: "linear-gradient(180deg,#120d1ff2 0%,#120d1fcc 45%,#120d1f66 75%,#120d1fd9 100%)",
    accent: "#ff5c8a",
    // The hourly chart needs commit times; without them the step is empty.
    when: (data) => data.rhythm.byHour.some((n) => n > 0),
    render: (ctx) => <Rhythm {...ctx} />,
  },
  {
    id: "streak",
    label: "Streak",
    scene: { palette: palettes.acid, cut: 0.5, offset: [4.0, -1.0], zoom: 1.3 },
    veil: "radial-gradient(80% 50% at 50% 35%, #0b0d0aee 0%, #0b0d0a99 60%, #0b0d0a40 100%)",
    accent: "#f5333f",
    theme: "light",
    surface: () => <OpArt className="absolute inset-0" />,
    when: (data) => data.streak.longest >= 2,
    render: (ctx) => <Streak {...ctx} />,
  },
  {
    id: "archetype",
    label: "Archetype",
    scene: { palette: palettes.lilac, cut: 0.3, offset: [-3.0, 3.0], zoom: 1.1 },
    veil: "radial-gradient(70% 50% at 50% 50%, #8a8a8a55 0%, #3a3a4a99 60%, #16132acc 100%)",
    accent: "#cdf564",
    render: (ctx) => <Archetype {...ctx} />,
  },
  {
    id: "soulmate",
    label: "Dev soulmate",
    scene: { palette: palettes.sunset, cut: 0.4, offset: [1.0, -3.5], zoom: 1.4 },
    veil: "radial-gradient(80% 60% at 50% 45%, #120d1ff0 0%, #120d1fb3 60%, #120d1f40 100%)",
    accent: "#f2c21b",
    surface: () => <SoulmateSurface />,
    when: (data) => data.soulmate !== undefined,
    render: (ctx) => <Soulmate {...ctx} />,
  },
  {
    id: "summary",
    label: "Your card",
    scene: { palette: palettes.heat, cut: 0.45, offset: [2.0, 4.0], zoom: 1.6 },
    veil: "#0b0b0c66",
    accent: "#cdf564",
    render: (ctx) => <Summary {...ctx} />,
  },
  {
    id: "outro",
    label: "Outro",
    scene: { palette: palettes.heat, cut: 0.38, offset: [0, 0], zoom: 1.7 },
    veil: "linear-gradient(180deg, transparent 0%, #0b0b0cf5 30%, #0b0b0cf5 70%, transparent 100%)",
    accent: "#cdf564",
    render: (ctx) => <Outro {...ctx} />,
  },
];
