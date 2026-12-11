import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/api/db/client";
import { gameMetadatas } from "@/api/db/schema";
import { env } from "@/api/env";
import { languageSchema } from "@/shared/language";

const tokenSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number(),
});

const coverSchema = z
  .object({ image_id: z.string().min(1) })
  .transform(
    ({ image_id }) =>
      `https://images.igdb.com/igdb/image/upload/t_cover_big/${image_id}.jpg`,
  );

const regionLanguageSchema = z
  .string()
  .transform((identifier) => identifier.split("-")[0].toLowerCase())
  .pipe(languageSchema().unwrap());

const localizationSchema = z.object({
  name: z.string(),
  region: z.object({ identifier: z.string() }).optional(),
  cover: coverSchema.optional(),
});

const gamesSchema = z.array(
  z.object({
    name: z.string(),
    summary: z.string().optional(),
    cover: coverSchema.optional(),
    alternative_names: z.array(z.object({ name: z.string() })).default([]),
    game_localizations: z.array(localizationSchema).default([]),
  }),
);

const searchTermSchema = z
  .string()
  .min(1)
  .transform((term) => term.replaceAll("\\", "\\\\").replaceAll('"', '\\"'));

const comparableNameSchema = z
  .string()
  .transform((name) => name.normalize("NFKC").toLowerCase());

let cachedToken: { value: string; expiresAt: number } | undefined;

async function getToken(clientId: string, clientSecret: string) {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

  const url = new URL("https://id.twitch.tv/oauth2/token");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("client_secret", clientSecret);
  url.searchParams.set("grant_type", "client_credentials");

  const response = await fetch(url, { method: "POST" });
  if (!response.ok) {
    throw new Error(`Twitch OAuth responded with ${response.status}`);
  }

  const token = tokenSchema.parse(await response.json());
  cachedToken = {
    value: token.access_token,
    expiresAt: Date.now() + (token.expires_in - 60) * 1000,
  };
  return cachedToken.value;
}

async function fetchIgdbGame(title: string) {
  const { IGDB_CLIENT_ID: clientId, IGDB_CLIENT_SECRET: clientSecret } = env;
  if (!clientId || !clientSecret) return null;

  const term = searchTermSchema.parse(title);
  const response = await fetch("https://api.igdb.com/v4/games", {
    method: "POST",
    headers: {
      "client-id": clientId,
      authorization: `Bearer ${await getToken(clientId, clientSecret)}`,
    },
    body: `fields name,summary,cover.image_id,alternative_names.name,game_localizations.name,game_localizations.region.identifier,game_localizations.cover.image_id; where name ~ "${term}" | alternative_names.name ~ "${term}" | game_localizations.name ~ "${term}"; limit 20;`,
  });
  if (!response.ok) {
    throw new Error(`IGDB responded with ${response.status}`);
  }

  const primary = languageSchema().parse(undefined);
  const wanted = comparableNameSchema.parse(title);

  for (const game of gamesSchema.parse(await response.json())) {
    const localizations = game.game_localizations.flatMap((localization) => {
      const language = regionLanguageSchema.safeParse(
        localization.region?.identifier,
      );
      return language.success
        ? [
            {
              language: language.data,
              name: localization.name,
              coverUrl: localization.cover ?? null,
            },
          ]
        : [];
    });

    const matched = [
      { language: primary, name: game.name },
      ...game.alternative_names.map(({ name }) => ({
        language: primary,
        name,
      })),
      ...localizations,
    ].find(
      (candidate) => comparableNameSchema.parse(candidate.name) === wanted,
    );
    if (!matched) continue;

    return {
      name: game.name,
      summary: game.summary ?? null,
      coverUrl: game.cover ?? null,
      language: matched.language,
      localizations: localizations.filter(
        (localization) => localization.language !== primary,
      ),
    };
  }

  return null;
}

export async function syncGameMetadata(
  game: { id: string },
  title: string,
): Promise<boolean> {
  const igdb = await fetchIgdbGame(title);
  if (!igdb) return false;

  const primary = languageSchema().parse(undefined);
  const now = new Date();

  const existing = await db
    .select({ language: gameMetadatas.language })
    .from(gameMetadatas)
    .where(eq(gameMetadatas.gameId, game.id));

  if (!existing.some((row) => row.language === igdb.language)) {
    await db
      .update(gameMetadatas)
      .set({ language: igdb.language, updatedAt: now })
      .where(
        and(eq(gameMetadatas.gameId, game.id), eq(gameMetadatas.title, title)),
      );
  }

  await db
    .insert(gameMetadatas)
    .values(
      [
        {
          language: primary,
          title: igdb.name,
          iconUrl: igdb.coverUrl,
          description: igdb.summary,
        },
        ...igdb.localizations.map((localization) => ({
          language: localization.language,
          title: localization.name,
          iconUrl: localization.coverUrl,
          description: null,
        })),
      ].map((row) => ({
        ...row,
        gameId: game.id,
        createdAt: now,
        updatedAt: now,
      })),
    )
    .onConflictDoUpdate({
      target: [gameMetadatas.gameId, gameMetadatas.language],
      set: {
        title: sql`excluded.title`,
        iconUrl: sql`excluded.icon_url`,
        description: sql`excluded.description`,
        updatedAt: now,
      },
    });

  return true;
}
