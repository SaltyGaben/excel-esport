// convex/validators.ts
import { v } from "convex/values";

export const seasonValidator = v.object({
  name: v.string(),
  startDate: v.string(),
  endDate: v.optional(v.string()),
  isActive: v.optional(v.boolean()),
});

export const eventValidator = v.object({
  seasonId: v.string(),
  trackId: v.string(),
  name: v.string(),
  roundNumber: v.number(),
  date: v.string(),
  completed: v.boolean(),
});

export const trackValidator = v.object({
  name: v.string(),
  location: v.string(),
  lengthKm: v.number(),
  imageUrl: v.string(),
});

export const qualifyingResultValidator = v.object({
  eventId: v.string(),
  seasonId: v.string(),
  userId: v.string(),
  teamId: v.string(),
  userDisplayName: v.string(),
  teamTag: v.optional(v.string()),
  position: v.number(),
  bestLapTimeMs: v.optional(v.number()),
});

export const raceResultValidator = v.object({
  eventId: v.string(),
  seasonId: v.string(),
  userId: v.string(),
  teamId: v.string(),
  userDisplayName: v.string(),
  teamTag: v.optional(v.string()),
  position: v.number(),
  gridPosition: v.number(),
  bestLapTimeMs: v.optional(v.number()),
  pointsAwarded: v.number(),
  penaltiesSeconds: v.number(),
  disqualified: v.boolean(),
});