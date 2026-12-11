import { type ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import type { ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { getGames } from "@/bot/utils/api";
import { integerOption, limitSchema } from "@/bot/utils/limit";

export default class GamesCommand implements ICommand {
  description = "Lists the recorded games";
  options = [integerOption("limit", "The number of entries to show")];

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
      .setTitle("Games")
      .setDescription(
        games
          .slice(0, limit)
          .map((game) => `- ${game.fallback?.title ?? game.title}`)
          .join("\n") || "No games recorded yet.",
      )
      .setFooter({ text: `${games.length} games` });

    await interaction.editReply({ embeds: [embed] });
  }
}
