import type {
  ButtonInteraction,
  ChatInputCommandInteraction,
  RESTPostAPIChatInputApplicationCommandsJSONBody,
} from "discord.js";
import type { GameSummary } from "@/shared/game-record";
import type { CommandContext } from "@/bot/types/context";

export interface GameFilterResult {
  games: GameSummary[];
  filtered: boolean;
}

export interface ICommand {
  description?: string;
  options?: RESTPostAPIChatInputApplicationCommandsJSONBody["options"];
  exec(
    context: CommandContext,
    interaction: ChatInputCommandInteraction,
    filter?: GameFilterResult,
  ): Promise<void> | void;
  onButton?(interaction: ButtonInteraction): Promise<void> | void;
}
