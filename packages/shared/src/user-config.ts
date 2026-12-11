import { z } from "zod";
import { languageSchema } from "@/shared/language";

export function userConfigSchema() {
  return z.object({ language: languageSchema() });
}

export type UserConfig = z.infer<ReturnType<typeof userConfigSchema>>;
