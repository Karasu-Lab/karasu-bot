import i18next from "i18next";
import { z } from "zod";
import en from "@/api/locales/en.json" with { type: "json" };
import ja from "@/api/locales/ja.json" with { type: "json" };
import { languageSchema } from "@/shared/language";

const defaultLanguage = languageSchema().parse(undefined);

await i18next.init({
  lng: defaultLanguage,
  fallbackLng: defaultLanguage,
  supportedLngs: languageSchema().unwrap().options,
  resources: { en: { translation: en }, ja: { translation: ja } },
  interpolation: { escapeValue: false },
});

export const i18n = i18next;

export const acceptLanguageSchema = z.string().transform(
  (header) =>
    header
      .split(",")
      .map((part) => {
        const [tag, quality] = part.trim().split(";q=");
        return {
          language: tag.split("-")[0].toLowerCase(),
          quality: quality === undefined ? 1 : Number(quality),
        };
      })
      .sort((a, b) => b.quality - a.quality)
      .map(({ language }) => languageSchema().unwrap().safeParse(language))
      .find((result) => result.success)?.data ?? defaultLanguage,
);
