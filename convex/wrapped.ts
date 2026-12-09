import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internalMutation, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { wrappedYear } from "./lib/season";

/** Regenerate a ready Wrapped at most this often. */
const FRESH_FOR = 6 * 60 * 60 * 1000;
/** A generation still running after this is assumed lost and may restart. */
const IN_FLIGHT_FOR = 2 * 60 * 1000;
/** Minimum gap between retries after an error. */
const RETRY_AFTER = 10 * 1000;

/** The signed-in user's Wrapped for the current season. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const year = wrappedYear();
    const row = await ctx.db
      .query("wrapped")
      .withIndex("by_user_year", (q) => q.eq("userId", userId).eq("year", year))
      .unique();
    if (row === null) return { year, status: "none" as const };
    return { year, status: row.status, data: row.data, error: row.error ?? null };
  },
});

/**
 * Start generating the Wrapped unless a fresh one exists or one is already on
 * the way. Safe to call on every visit. A refresh keeps the old data visible
 * (status stays "ready") until the new data replaces it.
 */
export const request = mutation({
  args: { timeZone: v.string() },
  returns: v.null(),
  handler: async (ctx, { timeZone }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not signed in");
    const year = wrappedYear();
    const now = Date.now();
    const row = await ctx.db
      .query("wrapped")
      .withIndex("by_user_year", (q) => q.eq("userId", userId).eq("year", year))
      .unique();

    let wrappedId;
    if (row === null) {
      wrappedId = await ctx.db.insert("wrapped", { userId, year, status: "pending", requestedAt: now });
    } else {
      const sinceRequest = now - row.requestedAt;
      if (row.status === "pending" && sinceRequest < IN_FLIGHT_FOR) return null;
      if (row.status === "error" && sinceRequest < RETRY_AFTER) return null;
      if (row.status === "ready") {
        if (now - (row.generatedAt ?? 0) < FRESH_FOR) return null;
        if (sinceRequest < IN_FLIGHT_FOR) return null;
      }
      await ctx.db.patch("wrapped", row._id, {
        status: row.status === "ready" ? "ready" : "pending",
        error: undefined,
        requestedAt: now,
      });
      wrappedId = row._id;
    }
    await ctx.scheduler.runAfter(0, internal.generate.run, {
      wrappedId,
      userId,
      year,
      timeZone: timeZone.slice(0, 64),
    });
    return null;
  },
});

export const finish = internalMutation({
  args: { wrappedId: v.id("wrapped"), data: v.any() },
  returns: v.null(),
  handler: async (ctx, { wrappedId, data }) => {
    await ctx.db.patch("wrapped", wrappedId, {
      status: "ready",
      data,
      error: undefined,
      generatedAt: Date.now(),
    });
    return null;
  },
});

export const fail = internalMutation({
  args: { wrappedId: v.id("wrapped"), error: v.string() },
  returns: v.null(),
  handler: async (ctx, { wrappedId, error }) => {
    const row = await ctx.db.get("wrapped", wrappedId);
    if (row === null) return null;
    // A failed refresh keeps showing the Wrapped that is already there.
    if (row.status === "ready") return null;
    await ctx.db.patch("wrapped", wrappedId, { status: "error", error });
    return null;
  },
});
