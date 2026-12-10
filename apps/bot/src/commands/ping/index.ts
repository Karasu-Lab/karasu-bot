import type { ChatInputCommandInteraction } from "discord.js";
import type { ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";

export default class PingCommand implements ICommand {
  description = "Replies with Pong!";

  async exec(
    _context: CommandContext,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> {
    await interaction.reply("Pong!");
  }
}
