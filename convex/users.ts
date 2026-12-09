import { v } from "convex/values";
import {getAuthUserId} from "@convex-dev/auth/server";
import { query, internalMutation } from "./_generated/server";
import { vGithubProfile } from "@convex-dev/auth/methods/github/server";

export const createUser = internalMutation({
    args: {
        method: v.object({
            name: v.literal("github"),
            profile: vGithubProfile,
        })
    },
    returns: v.id("users"),
    handler: async (ctx) => {
        return await ctx.db.insert("users", {});
      },
})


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
        return { id: user._id };
      },
})