import type {
  ButtonInteraction,
  ChatInputCommandInteraction,
  RESTPostAPIChatInputApplicationCommandsJSONBody,
} from "discord.js";
import type { CommandContext } from "@/bot/types/context";

export interface ICommand {
  description?: string;
  options?: RESTPostAPIChatInputApplicationCommandsJSONBody["options"];
  exec(
    context: CommandContext,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> | void;
  onButton?(interaction: ButtonInteraction): Promise<void> | void;
}
