import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { qualifyingResultValidator, raceResultValidator } from "./validators";

export const getQualifyingResultsByEvent = query({
    args: { eventId: v.string() },
    handler: async (ctx, { eventId }) => {
        return await ctx.db
            .query("qualifyingResults")
            .withIndex("by_eventId", (q) => q.eq("eventId", eventId))
            .collect();
    }
});

export const getRaceResultsByEvent = query({
    args: { eventId: v.string() },
    handler: async (ctx, { eventId }) => {
        return await ctx.db
            .query("raceResults")
            .withIndex("by_eventId", (q) => q.eq("eventId", eventId))
            .collect();
    }
});

export const saveQualifyingResults = mutation({
    args: { results: v.array(qualifyingResultValidator) },
    handler: async (ctx, { results }) => {
        for (const result of results) {
            await ctx.db.insert("qualifyingResults", {
                ...result,
                createdAt: new Date().toISOString(),
            });
        }
    }
});

export const saveRaceResults = mutation({
    args: { results: v.array(raceResultValidator) },
    handler: async (ctx, { results }) => {
        for (const result of results) {
            await ctx.db.insert("raceResults", {
                ...result,
                createdAt: new Date().toISOString(),
            });
        }
    }
});