import type { z } from "zod";
import { envelopeSchema } from "@/shared/envelope";
import {
  type GameActivityEventRequest,
  gameActivityEventRequestSchema,
} from "@/shared/game-activity";
import {
  type GameSummary,
  gamesResponseSchema,
  playtimeRankingResponseSchema,
} from "@/shared/game-record";
import { loadBotEnv } from "@/bot/env";

async function getApi<T extends z.ZodType>(
  path: string,
  schema: T,
): Promise<z.infer<T>> {
  const response = await fetch(new URL(path, loadBotEnv().API_URL));

  if (!response.ok) {
    throw new Error(`API responded with ${response.status}`);
  }

  const envelope = envelopeSchema.parse(await response.json());
  return schema.parse(envelope.data);
}

export function getGames(
  filter: { id?: string; name?: string; match?: "exact" | "partial" } = {},
): Promise<GameSummary[]> {
  const url = new URL("/api/v1/games", "http://localhost");
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined) url.searchParams.set(key, value);
  }
  return getApi(`${url.pathname}${url.search}`, gamesResponseSchema());
}

function formatPlaytime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${rest}s`;
  return `${rest}s`;
}

export async function getPlaytimeRanking(
  gameId: string,
  limit?: number,
): Promise<string> {
  const path = `/api/v1/games/${encodeURIComponent(gameId)}/playtime-ranking`;
  const ranking = await getApi(
    limit === undefined ? path : `${path}?limit=${limit}`,
    playtimeRankingResponseSchema(),
  );

  return (
    ranking
      .map(
        (entry, index) =>
          `${index + 1}. <@${entry.userId}> - ${formatPlaytime(entry.totalSeconds)}`,
      )
      .join("\n") || "No playtime recorded yet."
  );
}

export async function postGameActivityEvent(
  request: GameActivityEventRequest,
): Promise<void> {
  const body = gameActivityEventRequestSchema().parse(request);
  const response = await fetch(
    new URL("/api/v1/game-activity-events", loadBotEnv().API_URL),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    throw new Error(`API responded with ${response.status}`);
  }
}
