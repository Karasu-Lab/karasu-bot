import type { D1Database } from "@cloudflare/workers-types";

interface Env {
  DB: D1Database;
}

interface QueryRequest {
  sql: string;
  params: unknown[];
  method: "run" | "all" | "values" | "get";
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const { sql, params, method } = (await request.json()) as QueryRequest;
    const statement = env.DB.prepare(sql).bind(...params);

    if (method === "run") {
      await statement.run();
      return Response.json({ rows: [] });
    }

    const rows = await statement.raw();
    return Response.json({ rows: method === "get" ? (rows[0] ?? []) : rows });
  },
};
