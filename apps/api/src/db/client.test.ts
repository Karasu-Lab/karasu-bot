import { sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const d1Response = (rows: unknown[][]) =>
  Response.json({
    success: true,
    errors: [],
    result: [{ success: true, results: { rows } }],
  });

const loadDb = async () => (await import("@/api/db/client")).db;

describe("remote D1 over the Cloudflare REST API", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("CLOUDFLARE_ENV", "preview");
    vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", "account-id");
    vi.stubEnv("CLOUDFLARE_API_TOKEN", "api-token");
    vi.stubEnv("CLOUDFLARE_API_BASE_URL", "https://cloudflare.test/client/v4");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("queries the database configured for the selected environment", async () => {
    fetchMock.mockResolvedValue(d1Response([[1, "a"]]));
    const db = await loadDb();

    const rows = await db.all(sql`select 1`);

    expect(rows).toEqual([[1, "a"]]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      "https://cloudflare.test/client/v4/accounts/account-id/d1/database/979925c9-2afa-4fc4-9215-75f0a31c1e73/raw",
    );
    expect(init.headers).toMatchObject({ authorization: "Bearer api-token" });
    expect(JSON.parse(init.body as string)).toEqual({
      sql: "select 1",
      params: [],
    });
  });

  it("surfaces the API error instead of hiding it", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ success: false, errors: [{ code: 10000 }], result: [] }),
    );
    const db = await loadDb();

    await expect(db.all(sql`select 1`)).rejects.toThrow();
  });

  it("requires Cloudflare credentials", async () => {
    vi.stubEnv("CLOUDFLARE_API_TOKEN", "");

    await expect(loadDb()).rejects.toThrow();
  });
});
