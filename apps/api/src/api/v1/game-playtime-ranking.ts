import { desc, eq, sum } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { z } from "zod";
import { db } from "@/api/db/client";
import { gamePlayRecords } from "@/api/db/schema";
import { playtimeRankingResponseSchema } from "@/shared/game-record";

export function gamePlaytimeRankingRoute() {
  return new Elysia().get(
    "/games/:gameId/playtime-ranking",
    ({ params, query }) => {
      const totalSeconds = sum(gamePlayRecords.playSeconds).mapWith(Number);

      return db
        .select({ userId: gamePlayRecords.userId, totalSeconds })
        .from(gamePlayRecords)
        .where(eq(gamePlayRecords.gameId, params.gameId))
        .groupBy(gamePlayRecords.userId)
        .orderBy(desc(totalSeconds))
        .limit(query.limit);
    },
    {
      params: t.Object({ gameId: t.String() }),
      query: z.object({ limit: z.coerce.number().int().min(1).default(5) }),
      response: playtimeRankingResponseSchema(),
    },
  );
}
