import type { ChatInputCommandInteraction } from "discord.js";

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
