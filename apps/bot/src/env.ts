import { config } from "dotenv";
import { z } from "zod";
import { parseEnv, port } from "@/shared/env";

const snowflake = z.string().regex(/^\d{17,20}$/, "must be a Discord ID");

const botSchema = z
  .object({
    PORT: port.default(3000),
    BOT_PORT: port.default(8081),
    BOT_TOKEN: z.string().min(1),
    API_URL: z.url().optional(),
    COMMIT_HASH: z
      .string()
      .regex(
        /^([0-9a-f]{7,40}|unknown)$/,
        "must be a git commit hash or 'unknown'",
      )
      .default("unknown"),
    GUILD_ID: snowflake.default("1146910029929250918"),
    LAUNCH_LOG_CHANNEL_ID: snowflake.default("1574678789596651540"),
  })
  .transform(({ PORT, API_URL, ...rest }) => ({
    ...rest,
    API_URL: API_URL ?? `http://127.0.0.1:${PORT}`,
  }));

export const loadBotEnv = () => {
  config({ path: ".env.local", quiet: true });

  return parseEnv(botSchema);
};
