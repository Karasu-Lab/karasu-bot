import { fileURLToPath } from "node:url";
import type { D1Database } from "@cloudflare/workers-types";
import { drizzle as drizzleD1 } from "drizzle-orm/d1";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { drizzle as drizzleProxy } from "drizzle-orm/sqlite-proxy";
import { z } from "zod";
import { env } from "@/api/env";

export type Database = BaseSQLiteDatabase<"async", unknown>;

const gatewayResponse = z.object({ rows: z.array(z.unknown()) });

const createGatewayDatabase = (): Database =>
  drizzleProxy(async (sql, params, method) => {
    const response = await fetch(env.D1_GATEWAY_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sql, params, method }),
    });
    if (!response.ok) {
      throw new Error(`D1 gateway responded with ${response.status}`);
    }
    return gatewayResponse.parse(await response.json());
  });

const createWranglerDatabase = async (): Promise<Database> => {
  const { getPlatformProxy } = await import("wrangler");
  const proxy = await getPlatformProxy<{ DB: D1Database }>({
    configPath: fileURLToPath(new URL("../../wrangler.jsonc", import.meta.url)),
    persist: {
      path: fileURLToPath(new URL("../../.wrangler/state", import.meta.url)),
    },
    environment: env.CLOUDFLARE_ENV,
    remoteBindings: env.D1_REMOTE,
  });
  process.once("exit", () => void proxy.dispose());

  return drizzleD1(proxy.env.DB as never);
};

export const db: Database =
  env.D1_DRIVER === "wrangler"
    ? await createWranglerDatabase()
    : createGatewayDatabase();
