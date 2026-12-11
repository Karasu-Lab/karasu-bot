import { type ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { t } from "@/bot/i18n";
import type { ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { getGames } from "@/bot/utils/api";
import { integerOption, limitSchema } from "@/bot/utils/limit";

export default class GamesCommand implements ICommand {
  description = t("commands.games.description");
  options = [integerOption("limit", t("commands.games.limit"))];

  async exec(
    _context: CommandContext,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> {
    await interaction.deferReply();

    const limit = limitSchema(10).parse(
      interaction.options.getInteger("limit") ?? undefined,
    );
    const games = await getGames();

    const embed = new EmbedBuilder()
      .setTitle(t("commands.games.title"))
      .setDescription(
        games
          .slice(0, limit)
          .map((game) => `- ${game.fallback?.title ?? game.title}`)
          .join("\n") || t("commands.games.empty"),
      )
      .setFooter({ text: t("commands.games.count", { count: games.length }) });

    await interaction.editReply({ embeds: [embed] });
  }
}
