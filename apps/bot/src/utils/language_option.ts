import { ApplicationCommandOptionType } from "discord.js";
import { languageSchema } from "@/shared/language";

export const languageNameSchema = languageSchema()
  .unwrap()
  .transform(
    (language) =>
      new Intl.DisplayNames([language], { type: "language" }).of(language) ??
      language,
  );

export function languageOption(name: string, description: string) {
  return {
    name,
    description,
    type: ApplicationCommandOptionType.String as const,
    required: true as const,
    choices: languageSchema()
      .unwrap()
      .options.map((language) => ({
        name: languageNameSchema.parse(language),
        value: language,
      })),
  };
}
