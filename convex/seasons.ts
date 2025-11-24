import { query } from "./_generated/server";
import { mutation } from "./_generated/server";
import { seasonValidator } from "./validators";
import { v } from "convex/values";

export const getAllSeasons = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("seasons").collect();
    },
});

export const getSeasonById = query({
    args: { id: v.id("seasons") },
    handler: async (ctx, { id }) => {
        return await ctx.db.get(id);
    },
});

export const createSeason = mutation({
    args: { season: seasonValidator },
    handler: async (ctx, args) => {
        return ctx.db.insert("seasons", {
            ...args.season,
            createdAt: new Date().toISOString(),
        });
    },
});

export const deleteSeason = mutation({
    args: { id: v.id("seasons") },
    handler: async (ctx, { id }) => {
        await ctx.db.delete(id);
    },
});