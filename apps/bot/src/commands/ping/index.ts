import type { ChatInputCommandInteraction } from "discord.js";
import { t } from "@/bot/i18n";
import type { ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";

export default class PingCommand implements ICommand {
  description = t("commands.ping.description");

  async exec(
    _context: CommandContext,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> {
    await interaction.reply(t("commands.ping.reply"));
  }
}
