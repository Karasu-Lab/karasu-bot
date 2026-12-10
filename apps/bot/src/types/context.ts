import type { ChatInputCommandInteraction, Presence } from "discord.js";

export interface CommandContext {
  commandId: string;
  userId: string;
  userTag: string;
  guildId: string | null;
  channelId: string | null;
}

export function createCommandContext(
  commandId: string,
  interaction: ChatInputCommandInteraction,
): CommandContext {
  return {
    commandId,
    userId: interaction.user.id,
    userTag: interaction.user.tag,
    guildId: interaction.guildId,
    channelId: interaction.channelId,
  };
}

export interface EventContext {
  eventId: string;
  userId: string;
  userTag: string | null;
  guildId: string;
}

export function createEventContext(
  eventId: string,
  guildId: string,
  presence: Presence,
): EventContext {
  return {
    eventId,
    userId: presence.userId,
    userTag: presence.user?.tag ?? null,
    guildId,
  };
}
