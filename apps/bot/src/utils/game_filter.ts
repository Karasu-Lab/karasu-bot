import {
  ApplicationCommandOptionType,
  type ChatInputCommandInteraction,
  EmbedBuilder,
} from "discord.js";
import type { GameSummary } from "@/shared/game-record";
import type { GameFilterResult } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { getGames } from "@/bot/utils/api";

export const gameFilterOptions = [
  {
    name: "gameid",
    description: "The ID of the game",
    type: ApplicationCommandOptionType.String as const,
    required: false as const,
  },
  {
    name: "gamename",
    description: "The name of the game in any language",
    type: ApplicationCommandOptionType.String as const,
    required: false as const,
  },
];

export function gameFilter(options: { required: boolean; partial: boolean }) {
  return function (
    method: (
      context: CommandContext,
      interaction: ChatInputCommandInteraction,
      filter: GameFilterResult,
    ) => Promise<void>,
    _context: ClassMethodDecoratorContext,
  ) {
    return async function (
      this: unknown,
      context: CommandContext,
      interaction: ChatInputCommandInteraction,
    ): Promise<void> {
      await interaction.deferReply();

      const id = interaction.options.getString("gameid") ?? undefined;
      const name = interaction.options.getString("gamename") ?? undefined;
      const filtered = id !== undefined || name !== undefined;

      if (options.required && !filtered) {
        await interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setTitle("Game not specified")
              .setDescription("Specify either gameid or gamename."),
          ],
        });
        return;
      }

      let games: GameSummary[] = await getGames({ id, name });
      if (games.length === 0 && options.partial && name !== undefined) {
        games = await getGames({ id, name, match: "partial" });
      }

      if (filtered && games.length === 0) {
        await interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setTitle("Game not found")
              .setDescription(`No recorded game matches "${id ?? name}".`),
          ],
        });
        return;
      }

      await method.call(this, context, interaction, { games, filtered });
    };
  };
}
