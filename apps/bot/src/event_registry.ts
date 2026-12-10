import { readdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { Client } from "discord.js";
import { createEventContext } from "@/bot/types/context";
import type { IEvent } from "@/bot/types/event";

export class EventRegistryConfig {
  readonly eventsDir: URL;

  constructor(options: { eventsDir?: URL } = {}) {
    this.eventsDir = options.eventsDir ?? new URL("./events/", import.meta.url);
  }
}

export class EventRegistry {
  private readonly events = new Map<string, IEvent>();

  constructor(
    private readonly config: EventRegistryConfig = new EventRegistryConfig(),
  ) {}

  async load(): Promise<void> {
    await this.loadDirectory(this.config.eventsDir, "");
  }

  private async loadDirectory(dir: URL, id: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });

    if (id && entries.some((entry) => entry.name === "index.ts")) {
      const modulePath = new URL("./index.ts", dir);
      const module = await import(pathToFileURL(modulePath.pathname).href);
      const EventClass = module.default;

      if (typeof EventClass !== "function") {
        throw new Error(
          `Event "${id}" must default-export a class implementing IEvent`,
        );
      }

      this.events.set(id, new EventClass());
      return;
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;

      await this.loadDirectory(
        new URL(`./${entry.name}/`, dir),
        id ? `${id}/${entry.name}` : entry.name,
      );
    }
  }

  attach(client: Client): void {
    client.on("presenceUpdate", async (oldPresence, newPresence) => {
      const guildId = newPresence.guild?.id;
      if (!guildId) return;

      for (const [eventId, event] of this.events) {
        try {
          await event.onReceive(
            createEventContext(eventId, guildId, newPresence),
            { oldPresence, newPresence },
          );
        } catch (error) {
          console.error(`Event "${eventId}" failed:`, error);
        }
      }
    });
  }
}
