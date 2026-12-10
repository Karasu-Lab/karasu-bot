import { isNull } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "@/api/db/client";
import { games } from "@/api/db/schema";
import { gamesResponseSchema } from "@/shared/game-record";

export function gamesRoute() {
  return new Elysia().get(
    "/games",
    () =>
      db
        .select({
          id: games.id,
          discordGameId: games.discordGameId,
          title: games.title,
          iconUrl: games.iconUrl,
          description: games.description,
        })
        .from(games)
        .where(isNull(games.deletedAt))
        .orderBy(games.title),
    { response: gamesResponseSchema() },
  );
}
