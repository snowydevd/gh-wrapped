import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { query, internalMutation, internalQuery } from "./_generated/server";
import {
  vGithubProfile,
  type GithubProfile,
} from "@convex-dev/auth/methods/github/server";

const vMethod = v.object({
  name: v.literal("github"),
  profile: vGithubProfile,
});

function profileFields(profile: GithubProfile) {
  return {
    githubId: profile.id,
    login: profile.login,
    name: profile.name,
    avatarUrl: profile.avatarUrl,
  };
}

export const createUser = internalMutation({
  args: { method: vMethod },
  returns: v.id("users"),
  handler: async (ctx, { method }) => {
    return await ctx.db.insert("users", profileFields(method.profile));
  },
});

/** Runs on every sign-in: keeps login, name and avatar in sync with GitHub. */
export const onSignIn = internalMutation({
  args: { method: vMethod, userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { method, userId }) => {
    await ctx.db.patch("users", userId, profileFields(method.profile));
    return null;
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return null;
    }
    const user = await ctx.db.get("users", userId);
    if (user === null) {
      return null;
    }
    return { id: user._id, login: user.login ?? null };
  },
});

export const get = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db.get("users", userId);
  },
});
