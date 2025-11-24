import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { trackValidator } from "./validators";

export const getTracks = query({
	args: {},
	handler: async (ctx) => {
		return await ctx.db.query("tracks").collect();
	},
});

export const createTrack = mutation({
	args: { track: trackValidator },
	handler: async (ctx, args) => {
		return ctx.db.insert("tracks", {
			...args.track,
			createdAt: new Date().toISOString(),
		});
	},
});

export const deleteTrack = mutation({
	args: { id: v.id("tracks") },
	handler: async (ctx, { id }) => {
		await ctx.db.delete(id);
	},
});	
