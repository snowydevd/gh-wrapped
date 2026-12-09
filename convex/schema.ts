import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Profile fields are optional: users created before they were stored have
  // empty documents, and `onSignIn` fills them in on their next sign-in.
  users: defineTable({
    githubId: v.optional(v.string()),
    login: v.optional(v.string()),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  }),

  /** One generated Wrapped per user and year. */
  wrapped: defineTable({
    userId: v.id("users"),
    year: v.number(),
    status: v.union(v.literal("pending"), v.literal("ready"), v.literal("error")),
    /** A `WrappedData` (app/_wrapped/data.ts) once status is "ready". */
    data: v.optional(v.any()),
    /** User-facing reason, when status is "error". */
    error: v.optional(v.string()),
    requestedAt: v.number(),
    generatedAt: v.optional(v.number()),
  }).index("by_user_year", ["userId", "year"]),
});
