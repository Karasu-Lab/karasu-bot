import { type ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import type { GameFilterResult, ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { gameFilter, gameFilterOptions } from "@/bot/utils/game_filter";

export default class GameInfoCommand implements ICommand {
  description = "Shows the information of a game";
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
      .setTitle("Game Info")
      .addFields(
        { name: "ID", value: game.id },
        { name: "Language", value: game.language },
      );

    if (game.fallback && game.fallback.language !== game.language) {
      embed.addFields({
        name: `Title (${game.fallback.language})`,
        value: game.fallback.title,
      });
    }

    if (game.discordGameId) {
      embed.addFields({ name: "Discord Game ID", value: game.discordGameId });
    }
    if (game.description) embed.setDescription(game.description);

    await interaction.editReply({ embeds: [embed] });
  }
}
