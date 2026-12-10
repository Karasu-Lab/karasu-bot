import { Elysia } from "elysia";
import { db } from "@/api/db/client";
import { gameActivityEvents, games } from "@/api/db/schema";
import { gameActivityEventRequestSchema } from "@/shared/game-activity";

export function gameActivityEventsRoute() {
  return new Elysia().post(
    "/game-activity-events",
    async ({ body, set }) => {
      const now = new Date();

      const [game] = await db
        .insert(games)
        .values({
          discordGameId: body.discordGameId,
          title: body.title,
          iconUrl: body.iconUrl ?? null,
          description: body.description ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: games.discordGameId,
          set: {
            title: body.title,
            ...(body.iconUrl != null && { iconUrl: body.iconUrl }),
            ...(body.description != null && { description: body.description }),
            updatedAt: now,
          },
        })
        .returning({ id: games.id });

      await db.insert(gameActivityEvents).values({
        userId: body.userId,
        gameId: game.id,
        eventType: body.eventType,
        createdAt: now,
      });

      set.status = 201;
      return {
        userId: body.userId,
        gameId: game.id,
        eventType: body.eventType,
      };
    },
    { body: gameActivityEventRequestSchema() },
  );
}
