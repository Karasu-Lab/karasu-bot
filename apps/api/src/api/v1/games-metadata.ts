import { isNull, or } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "@/api/db/client";
import { games } from "@/api/db/schema";
import { fillMissingMetadata } from "@/api/igdb";

export function gamesMetadataRoute() {
  return new Elysia().put("/games/metadata", async () => {
    const missing = await db
      .select({
        id: games.id,
        title: games.title,
        iconUrl: games.iconUrl,
        description: games.description,
      })
      .from(games)
      .where(or(isNull(games.iconUrl), isNull(games.description)));

    const updated: string[] = [];
    for (const game of missing) {
      if (await fillMissingMetadata(game)) updated.push(game.id);
    }

    return { checked: missing.length, updated };
  });
}
