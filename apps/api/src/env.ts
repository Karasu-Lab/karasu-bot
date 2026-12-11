import { z } from "zod";
import { parseEnv, port } from "@/shared/env";

const apiSchema = z.object({
  PORT: port.default(3000),
  BOT_PORT: port.default(8081),
  D1_DRIVER: z.enum(["http", "wrangler"]).default("wrangler"),
  CLOUDFLARE_ENV: z.enum(["preview", "production"]).optional(),
  CLOUDFLARE_ACCOUNT_ID: z.string().min(1).optional(),
  CLOUDFLARE_API_TOKEN: z.string().min(1).optional(),
  CLOUDFLARE_API_BASE_URL: z
    .url()
    .default("https://api.cloudflare.com/client/v4"),
  D1_GATEWAY_URL: z.url().default("http://127.0.0.1:8787"),
  D1_REMOTE: z
    .enum(["true", "false"])
    .default("true")
    .transform((value) => value === "true"),
  IGDB_CLIENT_ID: z.string().min(1).optional(),
  IGDB_CLIENT_SECRET: z.string().min(1).optional(),
  COMMIT_HASH: z
    .string()
    .regex(
      /^([0-9a-f]{7,40}|unknown)$/,
      "must be a git commit hash or 'unknown'",
    )
    .default("unknown"),
});

export const env = parseEnv(apiSchema);
