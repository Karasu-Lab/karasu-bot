import type { ChatInputCommandInteraction } from "discord.js";
import { languageSchema } from "@/shared/language";
import { languageStorage, t } from "@/bot/i18n";
import type { ICommand } from "@/bot/types/command";
import type { CommandContext } from "@/bot/types/context";
import { putUserConfig } from "@/bot/utils/api";
import {
  languageNameSchema,
  languageOption,
} from "@/bot/utils/language_option";

export default class ConfigCommand implements ICommand {
  description = t("commands.config.description");
  options = [languageOption("language", t("commands.config.language"))];

  async exec(
    context: CommandContext,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> {
    const language = languageSchema()
      .unwrap()
      .parse(interaction.options.getString("language", true));

    await languageStorage.run(language, () =>
      putUserConfig(context.userId, { language }),
    );

    await interaction.reply(
      languageStorage.run(language, () =>
        t("commands.config.updated", {
          language: languageNameSchema.parse(language),
        }),
      ),
    );
  }
}
