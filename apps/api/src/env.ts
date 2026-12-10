import { z } from "zod";
import { parseEnv, port } from "@/shared/env";

const apiSchema = z.object({
  PORT: port.default(3000),
  BOT_PORT: port.default(8081),
  COMMIT_HASH: z
    .string()
    .regex(
      /^([0-9a-f]{7,40}|unknown)$/,
      "must be a git commit hash or 'unknown'",
    )
    .default("unknown"),
});

export const env = parseEnv(apiSchema);
