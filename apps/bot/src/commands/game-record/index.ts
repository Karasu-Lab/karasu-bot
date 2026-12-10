import {
  ApplicationCommandOptionType,
  type BaseMessageOptions,
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  EmbedBuilder,
} from "discord.js";
import {
  paginate,
  paginationButtons,
  parsePaginationId,
} from "@/bot/api/pagination";
import type { ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { getGames, getPlaytimeRanking } from "@/bot/utils/api";
import { integerOption, limitSchema } from "@/bot/utils/limit";

export default class GameRecordCommand implements ICommand {
  description = "Shows the playtime ranking of a game";
  options = [
    {
      name: "gamename",
      description: "The name of the game",
      type: ApplicationCommandOptionType.String as const,
      required: false as const,
    },
    integerOption("limit", "The number of ranking entries per game"),
    integerOption("pagesize", "The number of games per page"),
  ];

  async exec(
    _context: CommandContext,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> {
    await interaction.deferReply();

    const limit = interaction.options.getInteger("limit") ?? undefined;
    const name = interaction.options.getString("gamename")?.toLowerCase();

    if (name === undefined) {
      const pageSize = limitSchema(5).parse(
        interaction.options.getInteger("pagesize") ?? undefined,
      );
      await interaction.editReply(await this.buildPage(0, pageSize, limit));
      return;
    }

    const games = await getGames();
    const game =
      games.find((candidate) => candidate.title.toLowerCase() === name) ??
      games.find((candidate) => candidate.title.toLowerCase().includes(name));

    if (!game) {
      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setTitle("Game not found")
            .setDescription(`No recorded game matches "${name}".`),
        ],
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle(`${game.title} - Playtime Ranking`)
      .setDescription(await getPlaytimeRanking(game.id, limit));

    if (game.iconUrl) embed.setThumbnail(game.iconUrl);

    await interaction.editReply({ embeds: [embed] });
  }

  async onButton(interaction: ButtonInteraction): Promise<void> {
    const {
      page,
      args: [pageSize, limit],
    } = parsePaginationId(interaction.customId);

    await interaction.update(
      await this.buildPage(
        page,
        limitSchema(5).parse(Number(pageSize)),
        limit ? Number(limit) : undefined,
      ),
    );
  }

  private async buildPage(
    requestedPage: number,
    pageSize: number,
    limit: number | undefined,
  ): Promise<BaseMessageOptions> {
    const { items, page, totalPages } = paginate(
      await getGames(),
      requestedPage,
      pageSize,
    );
    const rankings = await Promise.all(
      items.map((game) => getPlaytimeRanking(game.id, limit)),
    );

    const embed = new EmbedBuilder()
      .setTitle("Game Records")
      .setFooter({ text: `Page ${page + 1} / ${totalPages}` });

    if (items.length === 0) {
      embed.setDescription("No games recorded yet.");
    } else {
      embed.addFields(
        items.map((game, index) => ({
          name: game.title,
          value: rankings[index],
        })),
      );
    }

    return {
      embeds: [embed],
      components: [
        paginationButtons({
          commandId: "game-record",
          page,
          totalPages,
          args: [pageSize, limit ?? ""],
        }),
      ],
    };
  }
}
