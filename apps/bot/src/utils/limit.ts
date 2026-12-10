import { ApplicationCommandOptionType } from "discord.js";
import { z } from "zod";

export function limitSchema(fallback: number) {
  return z.number().int().min(1).default(fallback);
}

export function integerOption(name: string, description: string) {
  return {
    name,
    description,
    type: ApplicationCommandOptionType.Integer as const,
    required: false as const,
    min_value: 1,
  };
}
