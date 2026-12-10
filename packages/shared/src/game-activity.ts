import { z } from "zod";

export enum GameActivityEventType {
  START = "START",
  END = "END",
}

export function gameActivityEventRequestSchema() {
  return z.object({
    userId: z.string().min(1),
    discordGameId: z.string().min(1),
    title: z.string().min(1),
    iconUrl: z.url().nullish(),
    description: z.string().nullish(),
    eventType: z.enum(GameActivityEventType),
  });
}

export type GameActivityEventRequest = z.infer<
  ReturnType<typeof gameActivityEventRequestSchema>
>;
