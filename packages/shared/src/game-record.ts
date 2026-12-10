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

export function playtimeRankingResponseSchema() {
  return z.object({ message: z.string() });
}

export type GameSummary = z.infer<ReturnType<typeof gameSummarySchema>>;
