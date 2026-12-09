"use node";
// Node runtime for full Intl time-zone support when bucketing commit hours.

import { v } from "convex/values";
import { env, internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { fetchCommitTimes, fetchYearActivity, GithubError } from "./lib/github";
import { buildWrapped, isValidTimeZone } from "./lib/compute";

/** How many of the user's most-committed repos to sample commit times from. */
const HOUR_SAMPLE_REPOS = 8;

export const run = internalAction({
  args: {
    wrappedId: v.id("wrapped"),
    userId: v.id("users"),
    year: v.number(),
    timeZone: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, { wrappedId, userId, year, timeZone }) => {
    const fail = (error: string) => ctx.runMutation(internal.wrapped.fail, { wrappedId, error });

    const token = env.GITHUB_TOKEN;
    if (!token) {
      console.error("GITHUB_TOKEN is not set on this deployment");
      await fail("Wrapped isn't set up on this server yet. Please try again later.");
      return null;
    }
    const user = await ctx.runQuery(internal.users.get, { userId });
    if (!user?.login) {
      await fail("We couldn't find your GitHub account. Sign out and sign in again.");
      return null;
    }

    try {
      const activity = await fetchYearActivity(token, user.login, year);
      if (activity.contributionsCollection.contributionCalendar.totalContributions === 0) {
        await fail(`We couldn't find any public activity for @${user.login} in ${year}.`);
        return null;
      }

      // The rhythm slide is optional, so a failure here is not fatal.
      let commitTimes: string[] = [];
      try {
        const repos = activity.contributionsCollection.commitContributionsByRepository
          .filter((r) => !r.repository.isPrivate)
          .sort((a, b) => b.contributions.totalCount - a.contributions.totalCount)
          .slice(0, HOUR_SAMPLE_REPOS)
          .map((r) => ({ owner: r.repository.owner.login, name: r.repository.name }));
        commitTimes = await fetchCommitTimes(token, activity.id, year, repos);
      } catch (e) {
        console.warn("Commit times unavailable:", e);
      }

      const data = buildWrapped({
        year,
        activity,
        commitTimes,
        timeZone: isValidTimeZone(timeZone) ? timeZone : "UTC",
      });
      await ctx.runMutation(internal.wrapped.finish, { wrappedId, data });
    } catch (e) {
      console.error("Wrapped generation failed:", e);
      if (e instanceof GithubError && e.kind === "not_found") {
        await fail(`GitHub has no user @${user.login}. Sign out and sign in again.`);
      } else if (e instanceof GithubError && e.kind === "rate_limited") {
        await fail("GitHub is busy right now. Try again in a few minutes.");
      } else {
        await fail("Something went wrong while reading your year. Please try again.");
      }
    }
    return null;
  },
});
