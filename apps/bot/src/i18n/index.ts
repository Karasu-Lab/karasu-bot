import { AsyncLocalStorage } from "node:async_hooks";
import i18next from "i18next";
import en from "@/bot/locales/en.json" with { type: "json" };
import ja from "@/bot/locales/ja.json" with { type: "json" };
import { type Language, languageSchema } from "@/shared/language";

const defaultLanguage = languageSchema().parse(undefined);

await i18next.init({
  lng: defaultLanguage,
  fallbackLng: defaultLanguage,
  supportedLngs: languageSchema().unwrap().options,
  resources: { en: { translation: en }, ja: { translation: ja } },
  interpolation: { escapeValue: false },
});

export const i18n = i18next;

export const languageStorage = new AsyncLocalStorage<Language>();

export function t(key: string, options: Record<string, unknown> = {}): string {
  return i18next.t(key, { lng: languageStorage.getStore(), ...options });
}
