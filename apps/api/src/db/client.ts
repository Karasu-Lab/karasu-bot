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

const wranglerConfigPath = fileURLToPath(
  new URL("../../wrangler.jsonc", import.meta.url),
);

const restResponse = z.object({
  success: z.boolean(),
  errors: z.array(z.unknown()),
  result: z.array(
    z.object({
      success: z.boolean(),
      results: z.object({ rows: z.array(z.array(z.unknown())) }),
    }),
  ),
});

const createRestDatabase = async (
  environment: string,
  accountId: string,
  apiToken: string,
): Promise<Database> => {
  const { unstable_readConfig } = await import("wrangler");
  const databaseId = unstable_readConfig(
    { config: wranglerConfigPath, env: environment },
    {},
  ).d1_databases[0]?.database_id;
  if (!databaseId) {
    throw new Error(`No D1 database configured for "${environment}"`);
  }

  const url = `${env.CLOUDFLARE_API_BASE_URL}/accounts/${accountId}/d1/database/${databaseId}/raw`;

  return drizzleProxy(async (sql, params, method) => {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ sql, params }),
    });
    const body = restResponse.parse(await response.json());
    if (!body.success) {
      throw body.errors;
    }
    const rows = body.result[0]?.results.rows ?? [];
    if (method === "run") return { rows: [] };
    return { rows: method === "get" ? (rows[0] ?? []) : rows };
  });
};

const createWranglerDatabase = async (): Promise<Database> => {
  const { getPlatformProxy } = await import("wrangler");
  const proxy = await getPlatformProxy<{ DB: D1Database }>({
    configPath: wranglerConfigPath,
    persist: {
      path: fileURLToPath(new URL("../../.wrangler/state", import.meta.url)),
    },
    environment: env.CLOUDFLARE_ENV,
    remoteBindings: env.D1_REMOTE,
  });
  process.once("exit", () => void proxy.dispose());

  return drizzleD1(proxy.env.DB as never);
};

const createDatabase = async (): Promise<Database> => {
  if (env.D1_DRIVER !== "wrangler") return createGatewayDatabase();

  if (env.D1_REMOTE && env.CLOUDFLARE_ENV) {
    if (!env.CLOUDFLARE_ACCOUNT_ID || !env.CLOUDFLARE_API_TOKEN) {
      throw new Error(
        "CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are required for remote D1",
      );
    }
    return createRestDatabase(
      env.CLOUDFLARE_ENV,
      env.CLOUDFLARE_ACCOUNT_ID,
      env.CLOUDFLARE_API_TOKEN,
    );
  }

  return createWranglerDatabase();
};

export const db: Database = await createDatabase();
