import type { ChatInputCommandInteraction } from "discord.js";
import type { CommandContext } from "@/bot/types/context";

export interface ICommand {
  description?: string;
  exec(
    context: CommandContext,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> | void;
}
