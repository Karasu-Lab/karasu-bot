import {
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
import { t } from "@/bot/i18n";
import type { GameFilterResult, ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { getGames, getPlaytimeRanking } from "@/bot/utils/api";
import { gameFilter, gameFilterOptions } from "@/bot/utils/game_filter";
import { integerOption, limitSchema } from "@/bot/utils/limit";

export default class GameRecordCommand implements ICommand {
  description = t("commands.gameRecord.description");
  options = [
    ...gameFilterOptions,
    integerOption("limit", t("commands.gameRecord.limit")),
    integerOption("pagesize", t("commands.gameRecord.pageSize")),
  ];

  @gameFilter({ required: false, partial: true })
  async exec(
    _context: CommandContext,
    interaction: ChatInputCommandInteraction,
    { games, filtered }: GameFilterResult,
  ): Promise<void> {
    const limit = interaction.options.getInteger("limit") ?? undefined;

    if (!filtered) {
      const pageSize = limitSchema(5).parse(
        interaction.options.getInteger("pagesize") ?? undefined,
      );
      await interaction.editReply(await this.buildPage(0, pageSize, limit));
      return;
    }

    const [game] = games;
    const embed = new EmbedBuilder()
      .setTitle(
        t("commands.gameRecord.rankingTitle", {
          title: game.fallback?.title ?? game.title,
        }),
      )
      .setDescription(
        (await getPlaytimeRanking(game.id, limit)) || t("ranking.empty"),
      );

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
    const games = await getGames();
    const rankings = await Promise.all(
      games.map((game) => getPlaytimeRanking(game.id, limit)),
    );
    const { items, page, totalPages } = paginate(
      games.flatMap((game, index) =>
        rankings[index] ? [{ game, ranking: rankings[index] }] : [],
      ),
      requestedPage,
      pageSize,
    );

    const embed = new EmbedBuilder()
      .setTitle(t("commands.gameRecord.title"))
      .setFooter({
        text: t("commands.gameRecord.footer", {
          page: page + 1,
          totalPages,
        }),
      });

    if (items.length === 0) {
      embed.setDescription(t("commands.gameRecord.empty"));
    } else {
      embed.addFields(
        items.map(({ game, ranking }) => ({
          name: game.fallback?.title ?? game.title,
          value: ranking,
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
