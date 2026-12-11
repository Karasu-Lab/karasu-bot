import { z } from "zod";

export function languageSchema() {
  return z
    .enum(["en", "ja", "zh", "ko", "fr", "de", "es", "it", "pt", "ru"])
    .default("en");
}

export type Language = z.infer<ReturnType<typeof languageSchema>>;
