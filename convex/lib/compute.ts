/**
 * Turns raw GitHub activity into the `WrappedData` the slides read. Pure
 * functions, so they can be tested without the network.
 */
import type { WrappedData } from "../../app/_wrapped/data";
import type { ContributionDay, ContributionLevel, YearActivity } from "./github";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const LEVEL: Record<ContributionLevel, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

/** "2026-03-17" → "Mar 17", without going through a time zone. */
export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

/** Hour of day (0–23) of an ISO instant in an IANA time zone. */
export function hourIn(iso: string, timeZone: string): number {
  const h = new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(
    new Date(iso),
  );
  return Number(h) % 24;
}

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Integer percentages that add up to exactly 100 (largest remainder). */
export function roundToHundred(weights: number[]): number[] {
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => (w / total) * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left-- <= 0) break;
    out[i] += 1;
  }
  return out;
}

/**
 * Only public repos are named. If the server token can see private repos,
 * their names must never reach someone else's Wrapped.
 */
function publicRepos(activity: YearActivity) {
  return activity.contributionsCollection.commitContributionsByRepository.filter(
    (r) => !r.repository.isPrivate,
  );
}

/** Language share, weighted by the user's commits to each repo. */
export function languages(activity: YearActivity): WrappedData["languages"] {
  const weight = new Map<string, number>();
  for (const { contributions, repository } of publicRepos(activity)) {
    const total = repository.languages.totalSize;
    if (total <= 0) continue;
    for (const { size, node } of repository.languages.edges) {
      weight.set(node.name, (weight.get(node.name) ?? 0) + (contributions.totalCount * size) / total);
    }
  }
  const top = [...weight.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const pct = roundToHundred(top.map(([, w]) => w));
  return top.map(([name], i) => ({ name, percent: pct[i] })).filter((l) => l.percent > 0);
}

export function topRepos(activity: YearActivity): WrappedData["topRepos"] {
  return publicRepos(activity)
    .sort((a, b) => b.contributions.totalCount - a.contributions.totalCount)
    .slice(0, 5)
    .map(({ contributions, repository }) => ({
      name: repository.name,
      commits: contributions.totalCount,
      stars: repository.stargazerCount,
    }));
}

function days(activity: YearActivity): ContributionDay[] {
  return activity.contributionsCollection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Weeks × 7 weekday slots (Sunday first), 0–4 like GitHub's graph. */
export function calendar(activity: YearActivity): number[][] {
  return activity.contributionsCollection.contributionCalendar.weeks.map((week) => {
    const slots = [0, 0, 0, 0, 0, 0, 0];
    for (const day of week.contributionDays) slots[day.weekday] = LEVEL[day.contributionLevel] ?? 0;
    return slots;
  });
}

export function longestStreak(all: ContributionDay[]): { longest: number; from: string; to: string } {
  let best = { longest: 0, from: "", to: "" };
  let run = 0;
  let start = "";
  for (const day of all) {
    if (day.contributionCount > 0) {
      if (run === 0) start = day.date;
      run += 1;
      if (run > best.longest) best = { longest: run, from: start, to: day.date };
    } else {
      run = 0;
    }
  }
  return best.longest === 0
    ? best
    : { longest: best.longest, from: shortDate(best.from), to: shortDate(best.to) };
}

export function rhythm(
  all: ContributionDay[],
  commitTimes: string[],
  timeZone: string,
): WrappedData["rhythm"] {
  const byHour = Array.from({ length: 24 }, () => 0);
  for (const t of commitTimes) byHour[hourIn(t, timeZone)] += 1;
  const peakHour = byHour.indexOf(Math.max(...byHour));

  const byWeekday = Array.from({ length: 7 }, () => 0);
  let busiest = { date: "", count: 0 };
  for (const day of all) {
    byWeekday[day.weekday] += day.contributionCount;
    if (day.contributionCount > busiest.count) busiest = { date: day.date, count: day.contributionCount };
  }
  return {
    byHour,
    peakHour,
    busiestWeekday: WEEKDAYS[byWeekday.indexOf(Math.max(...byWeekday))],
    busiestDay: { date: busiest.date ? shortDate(busiest.date) : "", count: busiest.count },
  };
}

/** A playful label from the shape of the year. First matching rule wins. */
export function archetype(input: {
  contributions: WrappedData["contributions"];
  rhythm: WrappedData["rhythm"];
  streak: number;
  languages: WrappedData["languages"];
  weekendShare: number;
  hasHours: boolean;
}): WrappedData["archetype"] {
  const { contributions: c, rhythm: r, streak, languages: langs, weekendShare, hasHours } = input;
  const night = hasHours && (r.peakHour >= 22 || r.peakHour < 4);
  if (night && c.commits > c.reviews) {
    return {
      title: "The Midnight Refactorer",
      description: "You do your best work when the notifications go quiet. The night shift ships.",
    };
  }
  if (hasHours && r.peakHour >= 4 && r.peakHour < 9) {
    return {
      title: "The Early Committer",
      description: "Your first push lands before most people's first coffee.",
    };
  }
  if (c.reviews >= 20 && c.reviews > c.pullRequests * 1.5) {
    return {
      title: "The Gatekeeper",
      description: "Nothing merges without your eyes on it. The codebase is better because of you.",
    };
  }
  if (streak >= 30) {
    return {
      title: "The Unbreakable",
      description: `${streak} days without breaking the chain. Consistency is your superpower.`,
    };
  }
  if (weekendShare >= 0.35) {
    return {
      title: "The Weekend Warrior",
      description: "Saturdays are for side projects, and you made the most of them.",
    };
  }
  if (langs.length >= 4 && (langs[0]?.percent ?? 100) < 45) {
    return {
      title: "The Polyglot",
      description: "No single language could hold you. You pick the right tool for each job.",
    };
  }
  if (c.pullRequests >= 30) {
    return {
      title: "The Shipper",
      description: "Branch, PR, merge, repeat. You kept the main branch moving all year.",
    };
  }
  return {
    title: "The Steady Builder",
    description: "Commit by commit, you built something real this year.",
  };
}

export function buildWrapped(input: {
  year: number;
  activity: YearActivity;
  commitTimes: string[];
  timeZone: string;
}): WrappedData {
  const { year, activity, commitTimes, timeZone } = input;
  const cc = activity.contributionsCollection;
  const all = days(activity);
  const contributions = {
    total: cc.contributionCalendar.totalContributions,
    commits: cc.totalCommitContributions,
    pullRequests: cc.totalPullRequestContributions,
    reviews: cc.totalPullRequestReviewContributions,
    issues: cc.totalIssueContributions,
  };
  const langs = languages(activity);
  const r = rhythm(all, commitTimes, timeZone);
  const streak = longestStreak(all);
  const total = all.reduce((a, d) => a + d.contributionCount, 0);
  const weekend = all
    .filter((d) => d.weekday === 0 || d.weekday === 6)
    .reduce((a, d) => a + d.contributionCount, 0);

  return {
    year,
    user: {
      login: activity.login,
      name: activity.name || activity.login,
      avatarUrl: activity.avatarUrl,
    },
    contributions,
    languages: langs,
    topRepos: topRepos(activity),
    rhythm: r,
    streak: { ...streak, calendar: calendar(activity) },
    archetype: archetype({
      contributions,
      rhythm: r,
      streak: streak.longest,
      languages: langs,
      weekendShare: total > 0 ? weekend / total : 0,
      hasHours: commitTimes.length > 0,
    }),
    stars: {
      received: activity.repositories.nodes.reduce((a, n) => a + n.stargazerCount, 0),
      given: activity.starredRepositories.totalCount,
    },
  };
}
