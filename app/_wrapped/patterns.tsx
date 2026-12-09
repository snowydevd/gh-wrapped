import type { CSSProperties } from "react";

/**
 * Flat, printed-looking backgrounds that alternate with the liquid ones:
 * op-art rings and checkers, hand-drawn line doodles, concentric stripes
 * and stacked discs.
 */

export const flat = {
  paper: "#ecebe4",
  charcoal: "#262626",
  red: "#f5333f",
  redDark: "#9c1219",
  yellow: "#f2c21b",
};

const rings = (a: string, b: string, w = 9) =>
  `repeating-radial-gradient(circle, ${a} 0 ${w}px, ${b} ${w}px ${w * 2}px)`;

/** Loose looping line drawn over a background. */
export function Scribble({
  className,
  style,
  color = "#ffffff",
  variant = 0,
}: {
  className?: string;
  style?: CSSProperties;
  color?: string;
  variant?: 0 | 1 | 2;
}) {
  const paths = [
    "M-20 70 C 60 10, 140 120, 110 60 S 40 -10, 170 30 S 300 140, 230 80 S 150 20, 260 10 S 380 60, 420 20",
    "M-10 40 C 80 120, 160 -20, 200 60 S 120 150, 90 90 S 220 10, 300 70 S 330 160, 420 110",
    "M-30 120 C 50 40, 120 40, 150 90 S 90 160, 70 110 S 200 20, 260 60 S 360 130, 430 40",
  ];
  return (
    <svg
      viewBox="0 0 400 160"
      aria-hidden
      className={className}
      style={style}
      fill="none"
      preserveAspectRatio="none"
    >
      <path
        d={paths[variant]}
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        pathLength={1}
        className="draw"
      />
      <path
        d={paths[(variant + 1) % 3]}
        stroke={color}
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinecap="round"
        transform="translate(0 18)"
        pathLength={1}
        className="draw"
        style={{ "--d": "300ms" } as CSSProperties}
      />
    </svg>
  );
}

/** Concentric stripes radiating from a corner. */
export function CornerStripes({
  className,
  corner = "bottom right",
  a = "#ffffff",
  b = flat.charcoal,
}: {
  className?: string;
  corner?: string;
  a?: string;
  b?: string;
}) {
  return (
    <div
      aria-hidden
      className={className}
      style={{
        background: `repeating-radial-gradient(circle at ${corner}, ${a} 0 7px, ${b} 7px 14px)`,
      }}
    />
  );
}

/** Op-art field: checkerboard with big concentric-ring discs on top. */
export function OpArt({ className }: { className?: string }) {
  const discs: { x: string; y: string; s: string }[] = [
    { x: "-18%", y: "-6%", s: "70%" },
    { x: "48%", y: "-12%", s: "75%" },
    { x: "20%", y: "28%", s: "62%" },
    { x: "-30%", y: "52%", s: "80%" },
    { x: "55%", y: "48%", s: "72%" },
    { x: "10%", y: "82%", s: "68%" },
  ];
  return (
    <div
      aria-hidden
      className={`overflow-hidden ${className ?? ""}`}
      style={{
        backgroundColor: flat.paper,
        backgroundImage: `repeating-conic-gradient(#111 0 25%, ${flat.paper} 0 50%)`,
        backgroundSize: "56px 56px",
      }}
    >
      {discs.map((d, i) => (
        <div
          key={i}
          className="absolute aspect-square rounded-full"
          style={{
            left: d.x,
            top: d.y,
            width: d.s,
            background: rings("#111", flat.paper, 11),
            boxShadow: `0 0 0 10px ${flat.paper}`,
          }}
        />
      ))}
    </div>
  );
}

/** Concentric rings block with a single coloured arc, for the photo slide. */
export function RingBlock({
  className,
  arc = flat.yellow,
}: {
  className?: string;
  arc?: string;
}) {
  return (
    <div aria-hidden className={`relative ${className ?? ""}`}>
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: rings("#ffffff", flat.charcoal, 6) }}
      />
      <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 size-full">
        <circle
          cx="50"
          cy="50"
          r="41"
          fill="none"
          stroke={arc}
          strokeWidth="7"
          strokeDasharray="90 168"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** A flattened 3D disc, like a coin seen from the side. */
export function Disc({
  color = flat.red,
  shade = flat.redDark,
  style,
  className,
}: {
  color?: string;
  shade?: string;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`absolute h-[22px] w-[38px] rounded-[50%] ${className ?? ""}`}
      style={{
        background: color,
        boxShadow: `0 6px 0 ${shade}`,
        ...style,
      }}
    />
  );
}
