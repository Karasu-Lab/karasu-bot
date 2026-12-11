import { and, eq, isNull, or } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "@/api/db/client";
import { gameMetadatas, games } from "@/api/db/schema";
import { syncGameMetadata } from "@/api/igdb";
import { languageSchema } from "@/shared/language";

export function gamesMetadataRoute() {
  return new Elysia().put("/games/metadata", async () => {
    const missing = await db
      .select({
        id: games.id,
        title: gameMetadatas.title,
      })
      .from(games)
      .innerJoin(
        gameMetadatas,
        and(
          eq(gameMetadatas.gameId, games.id),
          eq(gameMetadatas.language, languageSchema().parse(undefined)),
        ),
      )
      .where(
        or(isNull(gameMetadatas.iconUrl), isNull(gameMetadatas.description)),
      );

    const updated: string[] = [];
    for (const game of missing) {
      if (await syncGameMetadata(game, game.title)) updated.push(game.id);
    }

    return { checked: missing.length, updated };
  });
}
