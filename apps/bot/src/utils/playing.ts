import { ActivityType, type Presence } from "discord.js";

export interface PlayingGame {
  discordGameId: string;
  title: string;
}

export function playingGames(
  presence: Presence | null,
): Map<string, PlayingGame> {
  const games = new Map<string, PlayingGame>();

  for (const activity of presence?.activities ?? []) {
    if (activity.type === ActivityType.Custom) continue;
    if (!activity.applicationId && activity.type !== ActivityType.Playing) {
      continue;
    }

    const discordGameId = activity.applicationId ?? activity.name;
    games.set(discordGameId, { discordGameId, title: activity.name });
  }

  return games;
}
