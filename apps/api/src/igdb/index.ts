import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/api/db/client";
import { games } from "@/api/db/schema";
import { env } from "@/api/env";

const tokenSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number(),
});

const gamesSchema = z.array(
  z.object({
    summary: z.string().optional(),
    cover: z.object({ image_id: z.string().min(1) }).optional(),
  }),
);

export interface GameMetadata {
  iconUrl: string | null;
  description: string | null;
}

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

export async function fetchGameMetadata(
  title: string,
): Promise<GameMetadata | null> {
  const { IGDB_CLIENT_ID: clientId, IGDB_CLIENT_SECRET: clientSecret } = env;
  if (!clientId || !clientSecret) return null;

  const response = await fetch("https://api.igdb.com/v4/games", {
    method: "POST",
    headers: {
      "client-id": clientId,
      authorization: `Bearer ${await getToken(clientId, clientSecret)}`,
    },
    body: `search "${title.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"; fields summary,cover.image_id; limit 1;`,
  });
  if (!response.ok) {
    throw new Error(`IGDB responded with ${response.status}`);
  }

  const [game] = gamesSchema.parse(await response.json());
  if (!game) return null;

  return {
    iconUrl: game.cover
      ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${game.cover.image_id}.jpg`
      : null,
    description: game.summary ?? null,
  };
}

export async function fillMissingMetadata(game: {
  id: string;
  title: string;
  iconUrl: string | null;
  description: string | null;
}): Promise<boolean> {
  if (game.iconUrl !== null && game.description !== null) return false;

  const metadata = await fetchGameMetadata(game.title);
  if (!metadata) return false;

  await db
    .update(games)
    .set({
      iconUrl: game.iconUrl ?? metadata.iconUrl,
      description: game.description ?? metadata.description,
    })
    .where(eq(games.id, game.id));
  return true;
}
