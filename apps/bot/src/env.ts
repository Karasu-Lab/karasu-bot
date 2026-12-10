import { config } from "dotenv";
import { z } from "zod";
import { parseEnv, port } from "@/shared/env";

const botSchema = z.object({
  BOT_PORT: port.default(8081),
  BOT_TOKEN: z.string().min(1),
});

export const loadBotEnv = () => {
  config({ path: ".env.local", quiet: true });

  return parseEnv(botSchema);
};
