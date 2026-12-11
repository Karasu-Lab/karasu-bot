import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "drizzle-kit";

const localD1Directory = ".wrangler/state/v3/d1/miniflare-D1DatabaseObject";

// Wrangler stores the local D1 database under a hashed file name.
function findLocalD1File(): string | undefined {
  if (!existsSync(localD1Directory)) {
    return undefined;
  }

  const file = readdirSync(localD1Directory).find(
    (name) => name.endsWith(".sqlite") && name !== "metadata.sqlite",
  );

  return file ? join(localD1Directory, file) : undefined;
}

const localD1File = findLocalD1File();

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./migrations",
  ...(localD1File ? { dbCredentials: { url: `file:${localD1File}` } } : {}),
});
