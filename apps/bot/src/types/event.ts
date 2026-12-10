import type { Presence } from "discord.js";
import type { EventContext } from "@/bot/types/context";

export interface PresenceInteraction {
  oldPresence: Presence | null;
  newPresence: Presence;
}

export interface IEvent {
  onReceive(
    context: EventContext,
    interaction: PresenceInteraction,
  ): Promise<void> | void;
}
