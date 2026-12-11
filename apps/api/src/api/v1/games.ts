import { and, eq, exists, isNull, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { Elysia } from "elysia";
import { z } from "zod";
import { db } from "@/api/db/client";
import { gameActivityEvents, gameMetadatas, games } from "@/api/db/schema";
import { acceptLanguageSchema } from "@/api/i18n";
import { gamesResponseSchema } from "@/shared/game-record";
import { languageSchema } from "@/shared/language";

export function gamesRoute() {
  return new Elysia().get(
    "/games",
    async ({ query, request }) => {
      const primary = languageSchema().parse(undefined);
      const preferred = acceptLanguageSchema.parse(
        request.headers.get("accept-language") ?? "",
      );
      const fallback = alias(gameMetadatas, "fallback");

      const found = await db
        .select({
          id: games.id,
          discordGameId: games.discordGameId,
          language: gameMetadatas.language,
          title: gameMetadatas.title,
          iconUrl: sql<
            string | null
          >`coalesce(${gameMetadatas.iconUrl}, ${fallback.iconUrl})`,
          description: sql<
            string | null
          >`coalesce(${gameMetadatas.description}, ${fallback.description})`,
          fallbackLanguage: fallback.language,
          fallbackTitle: fallback.title,
        })
        .from(games)
        .innerJoin(gameMetadatas, eq(gameMetadatas.gameId, games.id))
        .leftJoin(
          fallback,
          and(eq(fallback.gameId, games.id), eq(fallback.language, primary)),
        )
        .where(
          and(
            isNull(games.deletedAt),
            exists(
              db
                .select({ one: sql`1` })
                .from(gameActivityEvents)
                .where(eq(gameActivityEvents.gameId, games.id)),
            ),
            query.id === undefined ? undefined : eq(games.id, query.id),
            query.name === undefined
              ? undefined
              : query.match === "exact"
                ? sql`lower(${gameMetadatas.title}) = lower(${query.name})`
                : sql`instr(lower(${gameMetadatas.title}), lower(${query.name})) > 0`,
          ),
        )
        .orderBy(
          sql`${gameMetadatas.language} = ${preferred} desc`,
          sql`${gameMetadatas.language} = ${primary} desc`,
          gameMetadatas.title,
        );

      return Object.values(Object.groupBy(found, (row) => row.id)).flatMap(
        (rows = []) =>
          rows
            .slice(0, 1)
            .map(({ fallbackLanguage, fallbackTitle, ...game }) => ({
              ...game,
              fallback:
                fallbackLanguage && fallbackTitle
                  ? { language: fallbackLanguage, title: fallbackTitle }
                  : null,
            })),
      );
    },
    {
      query: z.object({
        id: z.string().min(1).optional(),
        name: z.string().min(1).optional(),
        match: z.enum(["exact", "partial"]).default("exact"),
      }),
      response: gamesResponseSchema(),
    },
  );
}
