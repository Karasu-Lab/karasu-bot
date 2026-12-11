import { type ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { t } from "@/bot/i18n";
import type { GameFilterResult, ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { gameFilter, gameFilterOptions } from "@/bot/utils/game_filter";

export default class GameInfoCommand implements ICommand {
  description = t("commands.gameInfo.description");
  options = gameFilterOptions;

  @gameFilter({ required: true, partial: false })
  async exec(
    _context: CommandContext,
    interaction: ChatInputCommandInteraction,
    { games }: GameFilterResult,
  ): Promise<void> {
    const [game] = games;

    const embed = new EmbedBuilder()
      .setAuthor({ name: game.title, iconURL: game.iconUrl ?? undefined })
      .setTitle(t("commands.gameInfo.title"))
      .addFields(
        { name: t("commands.gameInfo.id"), value: game.id },
        { name: t("commands.gameInfo.language"), value: game.language },
      );

    if (game.fallback && game.fallback.language !== game.language) {
      embed.addFields({
        name: t("commands.gameInfo.fallbackTitle", {
          language: game.fallback.language,
        }),
        value: game.fallback.title,
      });
    }

    if (game.discordGameId) {
      embed.addFields({
        name: t("commands.gameInfo.discordGameId"),
        value: game.discordGameId,
      });
    }
    if (game.description) embed.setDescription(game.description);

    await interaction.editReply({ embeds: [embed] });
  }
}
