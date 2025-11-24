import { query } from "./_generated/server";
import { mutation } from "./_generated/server";
import { eventValidator } from "./validators";
import { v } from "convex/values";

export const getAllEvents = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query('events').collect();
    },
});

export const createRaceEvent = mutation({
    args: { event: eventValidator },
    handler: async (ctx, args) => {
        return ctx.db.insert('events', {
            ...args.event,
            createdAt: new Date().toISOString(),
        });
    }
});

export const deleteEvent = mutation({
    args: { id: v.id("events") },
    handler: async (ctx, { id }) => {
        await ctx.db.delete(id);
    },
});