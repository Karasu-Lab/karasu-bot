import { desc, eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "@/api/db/client";
import { gameActivityEvents, gamePlayRecords, games } from "@/api/db/schema";
import {
  GameActivityEventType,
  gameActivityEventRequestSchema,
} from "@/shared/game-activity";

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

      const [previous] =
        body.eventType === GameActivityEventType.END
          ? await db
              .select()
              .from(gameActivityEvents)
              .where(eq(gameActivityEvents.userId, body.userId))
              .orderBy(desc(gameActivityEvents.createdAt))
              .limit(1)
          : [];

      await db.insert(gameActivityEvents).values({
        userId: body.userId,
        gameId: game.id,
        eventType: body.eventType,
        createdAt: now,
      });

      // Only a START immediately followed by an END of the same user and game
      // forms a play record; an END without its START is ignored.
      if (
        previous?.eventType === GameActivityEventType.START &&
        previous.gameId === game.id
      ) {
        await db.insert(gamePlayRecords).values({
          gameId: game.id,
          userId: body.userId,
          playSeconds: Math.floor(
            (now.getTime() - previous.createdAt.getTime()) / 1000,
          ),
          createdAt: now,
        });
      }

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
