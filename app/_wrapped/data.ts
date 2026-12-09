/**
 * The shape every Wrapped slide reads from. For now it is filled with mock
 * data; the GitHub API layer will produce this same object later.
 */
export type WrappedData = {
  year: number;
  user: {
    login: string;
    name: string;
    avatarUrl: string | null;
  };
  contributions: {
    total: number;
    commits: number;
    pullRequests: number;
    reviews: number;
    issues: number;
    /**
     * Percentile among all GitHub users, e.g. 3 means "top 3%". Not computed
     * for real users yet (GitHub has no global ranking), so it may be absent.
     */
    topPercent?: number;
  };
  /** Share of code by language, sorted desc, percentages sum to ~100. */
  languages: { name: string; percent: number }[];
  topRepos: { name: string; commits: number; stars: number }[];
  rhythm: {
    /** Contributions per hour of day, 24 entries (0 = midnight). */
    byHour: number[];
    peakHour: number;
    busiestWeekday: string;
    busiestDay: { date: string; count: number };
  };
  streak: {
    longest: number;
    from: string;
    to: string;
    /** 53 weeks × 7 days, 0–4 intensity levels like GitHub's graph. */
    calendar: number[][];
  };
  archetype: {
    title: string;
    description: string;
  };
  stars: { received: number; given: number };
  /**
   * The developer whose year looks most like yours: languages, hours,
   * starred repos and commit rhythm. Not computed for real users yet; the
   * step is skipped when absent.
   */
  soulmate?: {
    login: string;
    name: string;
    avatarUrl: string | null;
    /** 0–100 similarity score. */
    match: number;
    shared: { label: string; detail: string }[];
    tagline: string;
  };
};

/** Deterministic pseudo-random so the mock is stable between renders. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function mockCalendar(): number[][] {
  const rand = seeded(2026);
  return Array.from({ length: 53 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      // A long streak in the middle of the year.
      if (w >= 22 && w <= 28) return 2 + Math.floor(rand() * 3);
      const weekend = d === 0 || d === 6;
      const r = rand() + (weekend ? -0.25 : 0.1);
      if (r < 0.28) return 0;
      if (r < 0.55) return 1;
      if (r < 0.78) return 2;
      if (r < 0.93) return 3;
      return 4;
    }),
  );
}

export const mockWrapped: WrappedData = {
  year: 2026,
  user: {
    login: "octodev",
    name: "Octo Dev",
    avatarUrl: null,
  },
  contributions: {
    total: 2847,
    commits: 2104,
    pullRequests: 312,
    reviews: 289,
    issues: 142,
    topPercent: 3,
  },
  languages: [
    { name: "TypeScript", percent: 62 },
    { name: "Python", percent: 17 },
    { name: "Rust", percent: 9 },
    { name: "Go", percent: 7 },
    { name: "CSS", percent: 5 },
  ],
  topRepos: [
    { name: "gh-wrapped", commits: 412, stars: 1280 },
    { name: "tiny-orm", commits: 306, stars: 642 },
    { name: "dotfiles", commits: 251, stars: 88 },
    { name: "edge-cache", commits: 198, stars: 431 },
    { name: "pixel-synth", commits: 143, stars: 207 },
  ],
  rhythm: {
    byHour: [
      42, 28, 14, 6, 2, 1, 3, 9, 31, 64, 88, 97, 71, 80, 104, 118, 126, 131,
      109, 122, 158, 196, 231, 174,
    ],
    peakHour: 22,
    busiestWeekday: "Tuesday",
    busiestDay: { date: "Mar 17", count: 64 },
  },
  streak: {
    longest: 47,
    from: "May 31",
    to: "Jul 16",
    calendar: mockCalendar(),
  },
  archetype: {
    title: "The Midnight Refactorer",
    description:
      "You do your best work when the world logs off. Clean diffs, late pushes, zero fear of a big rename.",
  },
  stars: { received: 2648, given: 391 },
  soulmate: {
    login: "nightcommit",
    name: "Nora Vex",
    avatarUrl: null,
    match: 94,
    shared: [
      { label: "TypeScript-first", detail: "62% vs 58% of your code" },
      { label: "After-dark pushes", detail: "Both peak at 10 PM" },
      { label: "Same taste", detail: "31 starred repos in common" },
      { label: "Tuesday energy", detail: "Your busiest weekday, too" },
    ],
    tagline: "You've never met, but your commit graphs would get along.",
  },
};
