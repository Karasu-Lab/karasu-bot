import { and, desc, eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "@/api/db/client";
import {
  activityLogs,
  gameActivityEvents,
  gameMetadatas,
  gamePlayRecords,
  games,
} from "@/api/db/schema";
import { syncGameMetadata } from "@/api/igdb";
import {
  GameActivityEventType,
  gameActivityEventRequestSchema,
} from "@/shared/game-activity";

export function gameActivityEventsRoute() {
  return new Elysia().post(
    "/game-activity-events",
    async ({ body, set }) => {
      const now = new Date();

      await db.insert(activityLogs).values({ context: body, createdAt: now });

      const [game] = await db
        .insert(games)
        .values({
          discordGameId: body.discordGameId,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: games.discordGameId,
          set: { updatedAt: now },
        })
        .returning({ id: games.id });

      await db
        .insert(gameMetadatas)
        .values({
          gameId: game.id,
          title: body.title,
          iconUrl: body.iconUrl ?? null,
          description: body.description ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing({
          target: [gameMetadatas.gameId, gameMetadatas.language],
        });

      const [previous] = await db
        .select()
        .from(gameActivityEvents)
        .where(
          and(
            eq(gameActivityEvents.userId, body.userId),
            eq(gameActivityEvents.gameId, game.id),
          ),
        )
        .orderBy(desc(gameActivityEvents.createdAt))
        .limit(1);

      if (previous?.eventType === body.eventType) {
        set.status = 200;
        return {
          userId: body.userId,
          gameId: game.id,
          eventType: body.eventType,
        };
      }

      const [event] = await db
        .insert(gameActivityEvents)
        .values({
          userId: body.userId,
          gameId: game.id,
          eventType: body.eventType,
          createdAt: now,
        })
        .returning();

      if (previous?.eventType === GameActivityEventType.START) {
        await db.insert(gamePlayRecords).values({
          gameId: game.id,
          userId: body.userId,
          playSeconds: Math.floor(
            (event.createdAt.getTime() - previous.createdAt.getTime()) / 1000,
          ),
          createdAt: event.createdAt,
        });
      }

      await syncGameMetadata(game, body.title);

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
