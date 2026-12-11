import {
  ApplicationCommandOptionType,
  type ChatInputCommandInteraction,
  EmbedBuilder,
} from "discord.js";
import type { ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { getGames } from "@/bot/utils/api";

export default class GameInfoCommand implements ICommand {
  description = "Shows the information of a game";
  options = [
    {
      name: "gameid",
      description: "The ID of the game",
      type: ApplicationCommandOptionType.String as const,
      required: false as const,
    },
    {
      name: "gamename",
      description: "The exact name of the game",
      type: ApplicationCommandOptionType.String as const,
      required: false as const,
    },
  ];

  async exec(
    _context: CommandContext,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> {
    await interaction.deferReply();

    const gameId = interaction.options.getString("gameid");
    const gameName = interaction.options.getString("gamename");

    if (gameId === null && gameName === null) {
      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setTitle("Game not specified")
            .setDescription("Specify either gameid or gamename."),
        ],
      });
      return;
    }

    const game = (await getGames()).find(
      (candidate) =>
        (gameId === null || candidate.id === gameId) &&
        (gameName === null || candidate.title === gameName),
    );

    if (!game) {
      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setTitle("Game not found")
            .setDescription(
              `No recorded game matches "${gameId ?? gameName}".`,
            ),
        ],
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setAuthor({ name: game.title, iconURL: game.iconUrl ?? undefined })
      .setTitle("Game Info")
      .addFields(
        { name: "ID", value: game.id },
        { name: "Discord Game ID", value: game.discordGameId },
      );

    if (game.description) embed.setDescription(game.description);

    await interaction.editReply({ embeds: [embed] });
  }
}
