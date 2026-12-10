import { asc, eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { z } from "zod";
import { db } from "@/api/db/client";
import { gameActivityEvents } from "@/api/db/schema";
import { GameActivityEventType } from "@/shared/game-activity";
import { playtimeRankingResponseSchema } from "@/shared/game-record";

function formatPlaytime(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function gamePlaytimeRankingRoute() {
  return new Elysia().get(
    "/games/:gameId/playtime-ranking",
    async ({ params, query }) => {
      const events = await db
        .select()
        .from(gameActivityEvents)
        .where(eq(gameActivityEvents.gameId, params.gameId))
        .orderBy(asc(gameActivityEvents.createdAt));

      const startedAt = new Map<string, number>();
      const playtime = new Map<string, number>();

      for (const event of events) {
        const at = event.createdAt.getTime();

        if (event.eventType === GameActivityEventType.START) {
          startedAt.set(event.userId, at);
          continue;
        }

        const start = startedAt.get(event.userId);
        if (start === undefined) continue;

        startedAt.delete(event.userId);
        playtime.set(
          event.userId,
          (playtime.get(event.userId) ?? 0) + at - start,
        );
      }

      const lines = [...playtime]
        .sort(([, a], [, b]) => b - a)
        .slice(0, query.limit)
        .map(
          ([userId, ms], index) =>
            `${index + 1}. <@${userId}> - ${formatPlaytime(ms)}`,
        );

      return { message: lines.join("\n") || "No playtime recorded yet." };
    },
    {
      params: t.Object({ gameId: t.String() }),
      query: z.object({ limit: z.coerce.number().int().min(1).default(5) }),
      response: playtimeRankingResponseSchema(),
    },
  );
}
