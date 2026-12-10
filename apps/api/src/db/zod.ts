import { z } from "zod";
import { GameActivityEventType } from "@/shared/game-activity";

export function gameSchema() {
  return z.object({
    id: z.string().min(1),
    discordGameId: z.string().min(1),
    title: z.string().min(1),
    iconUrl: z.url().nullable(),
    description: z.string().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    deletedAt: z.date().nullable(),
  });
}

export function gameActivityEventSchema() {
  return z.object({
    userId: z.string().min(1),
    gameId: z.string().min(1),
    eventType: z.enum(GameActivityEventType),
    createdAt: z.date(),
  });
}

export type Game = z.infer<ReturnType<typeof gameSchema>>;
export type GameActivityEvent = z.infer<
  ReturnType<typeof gameActivityEventSchema>
>;
