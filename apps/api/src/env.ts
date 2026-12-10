import { z } from "zod";
import { parseEnv, port } from "@/shared/env";

const apiSchema = z.object({
  PORT: port.default(3000),
  BOT_PORT: port.default(8081),
  D1_DRIVER: z.enum(["http", "wrangler"]).default("wrangler"),
  CLOUDFLARE_ENV: z.enum(["preview", "production"]).optional(),
  D1_GATEWAY_URL: z.url().default("http://127.0.0.1:8787"),
  D1_REMOTE: z
    .enum(["true", "false"])
    .default("true")
    .transform((value) => value === "true"),
  COMMIT_HASH: z
    .string()
    .regex(
      /^([0-9a-f]{7,40}|unknown)$/,
      "must be a git commit hash or 'unknown'",
    )
    .default("unknown"),
});

export const env = parseEnv(apiSchema);
