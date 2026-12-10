import { Elysia } from "elysia";
import { env } from "@/api/env";

export const version = new Elysia().get("/version", () => ({
  version: env.COMMIT_HASH,
}));
