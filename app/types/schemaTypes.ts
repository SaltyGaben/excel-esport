import type { Doc } from "~~/convex/_generated/dataModel"

type Season = Doc<'seasons'>
type Track = Doc<'tracks'>
type Event = Doc<'events'>
type User = Doc<'users'>
type QualifyingResult = Doc<'qualifyingResults'>
type RaceResult = Doc<'raceResults'>

export type { Season, Track, Event, User, QualifyingResult, RaceResult }