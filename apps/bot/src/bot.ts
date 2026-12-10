import { createServer } from "node:http";
import { Client, Events, GatewayIntentBits } from "discord.js";
import { CommandRegistry } from "@/bot/command_registry";
import { loadBotEnv } from "@/bot/env";
import { EventRegistry } from "@/bot/event_registry";

const botEnv = loadBotEnv();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildPresences],
});

const registry = new CommandRegistry();
registry.attach(client);

const eventRegistry = new EventRegistry();
eventRegistry.attach(client);

client.once(Events.ClientReady, async (ready) => {
  console.log(`Discord bot logged in as ${ready.user.tag}`);

  try {
    await eventRegistry.load();
    await registry.load();
    await registry.register(botEnv.BOT_TOKEN, ready.application.id);
  } catch (error) {
    console.error("Command registration failed:", error);
  }
});

createServer((_req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ ready: client.isReady() }));
}).listen(botEnv.BOT_PORT, "127.0.0.1", () => {
  console.log(`Bot internal server on http://127.0.0.1:${botEnv.BOT_PORT}`);
});

client.login(botEnv.BOT_TOKEN).catch((error) => {
  console.error("Discord bot login failed:", error);
});
