import { z } from "zod";

export function gameSummarySchema() {
  return z.object({
    id: z.string().min(1),
    discordGameId: z.string().min(1),
    title: z.string().min(1),
    iconUrl: z.url().nullable(),
    description: z.string().nullable(),
  });
}

export function gamesResponseSchema() {
  return z.array(gameSummarySchema());
}

export function playtimeRankingEntrySchema() {
  return z.object({
    userId: z.string().min(1),
    totalSeconds: z.number().int().nonnegative(),
  });
}

export function playtimeRankingResponseSchema() {
  return z.array(playtimeRankingEntrySchema());
}

export type GameSummary = z.infer<ReturnType<typeof gameSummarySchema>>;
