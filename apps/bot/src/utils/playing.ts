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
    if (activity.type !== ActivityType.Playing || !activity.applicationId) {
      continue;
    }
    games.set(activity.applicationId, {
      discordGameId: activity.applicationId,
      title: activity.name,
    });
  }

  return games;
}
