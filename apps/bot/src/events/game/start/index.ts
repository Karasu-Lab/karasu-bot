import type { EventContext } from "@/bot/types/context";
import type { IEvent, PresenceInteraction } from "@/bot/types/event";
import { GameActivityEventType } from "@/shared/game-activity";
import { postGameActivityEvent } from "@/bot/utils/api";
import { playingGames } from "@/bot/utils/playing";

export default class GameStartEvent implements IEvent {
  async onReceive(
    context: EventContext,
    { oldPresence, newPresence }: PresenceInteraction,
  ): Promise<void> {
    if (!oldPresence) return;

    const before = playingGames(oldPresence);
    for (const [id, game] of playingGames(newPresence)) {
      if (before.has(id)) continue;
      await postGameActivityEvent({
        userId: context.userId,
        ...game,
        eventType: GameActivityEventType.START,
      });
    }
  }
}
