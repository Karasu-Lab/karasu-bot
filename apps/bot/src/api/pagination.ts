import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import { z } from "zod";
import { t } from "@/bot/i18n";

export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
}

export interface PaginationButtonsOptions {
  commandId: string;
  page: number;
  totalPages: number;
  args: (string | number)[];
}

export interface ParsedPaginationId {
  commandId: string;
  page: number;
  args: string[];
}

export function paginate<T>(
  items: T[],
  requestedPage: number,
  pageSize: number,
): Page<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requestedPage, totalPages - 1);

  return {
    items: items.slice(page * pageSize, (page + 1) * pageSize),
    page,
    totalPages,
  };
}

export function paginationButtons({
  commandId,
  page,
  totalPages,
  args,
}: PaginationButtonsOptions): ActionRowBuilder<ButtonBuilder> {
  const customId = (target: number) => [commandId, target, ...args].join(":");

  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(customId(page - 1))
      .setLabel(t("pagination.previous"))
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page === 0),
    new ButtonBuilder()
      .setCustomId(customId(page + 1))
      .setLabel(t("pagination.next"))
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page >= totalPages - 1),
  );
}

export function parsePaginationId(customId: string): ParsedPaginationId {
  const [commandId, page, ...args] = customId.split(":");

  return {
    commandId,
    page: z.coerce.number().int().min(0).parse(page),
    args,
  };
}
