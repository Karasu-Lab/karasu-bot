import { readdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  type ChatInputCommandInteraction,
  type Client,
  REST,
  Routes,
} from "discord.js";
import { parsePaginationId } from "@/bot/api/pagination";
import type { ICommand } from "@/bot/types/command";
import { createCommandContext } from "@/bot/types/context";

export class CommandRegistryConfig {
  readonly commandsDir: URL;
  readonly defaultDescription: string;

  constructor(
    options: { commandsDir?: URL; defaultDescription?: string } = {},
  ) {
    this.commandsDir =
      options.commandsDir ?? new URL("./commands/", import.meta.url);
    this.defaultDescription =
      options.defaultDescription ?? "No description provided";
  }
}

export class CommandRegistry {
  private readonly commands = new Map<string, ICommand>();

  constructor(
    private readonly config: CommandRegistryConfig = new CommandRegistryConfig(),
  ) {}

  async load(): Promise<void> {
    const { commandsDir } = this.config;
    const entries = await readdir(commandsDir, { withFileTypes: true });

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;

      const modulePath = new URL(`./${entry.name}/index.ts`, commandsDir);
      const module = await import(pathToFileURL(modulePath.pathname).href);
      const CommandClass = module.default;

      if (typeof CommandClass !== "function") {
        throw new Error(
          `Command "${entry.name}" must default-export a class implementing ICommand`,
        );
      }

      this.commands.set(entry.name, new CommandClass());
    }
  }

  async register(token: string, applicationId: string): Promise<void> {
    const body = [...this.commands].map(([id, command]) => ({
      name: id,
      description: command.description ?? this.config.defaultDescription,
      options: command.options,
    }));

    const rest = new REST().setToken(token);
    await rest.put(Routes.applicationCommands(applicationId), { body });
  }

  async dispatch(interaction: ChatInputCommandInteraction): Promise<void> {
    const command = this.commands.get(interaction.commandName);
    if (!command) return;

    const context = createCommandContext(interaction.commandName, interaction);
    await command.exec(context, interaction);
  }

  attach(client: Client): void {
    client.on("interactionCreate", async (interaction) => {
      if (interaction.isButton()) {
        const { commandId } = parsePaginationId(interaction.customId);
        await this.commands.get(commandId)?.onButton?.(interaction);
        return;
      }

      if (!interaction.isChatInputCommand()) return;

      try {
        await this.dispatch(interaction);
      } catch (error) {
        console.error(`Command "${interaction.commandName}" failed:`, error);
        const message = "An error occurred while executing the command.";
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ content: message, ephemeral: true });
        } else {
          await interaction.reply({ content: message, ephemeral: true });
        }
      }
    });
  }
}
