import { Elysia, t } from "elysia";
import { db } from "@/api/db/client";
import { userConfigs } from "@/api/db/schema";
import { userConfigSchema } from "@/shared/user-config";

export function updateUserConfigRoute() {
  return new Elysia().put(
    "/users/:userId/config",
    async ({ body, params }) => {
      const now = new Date();

      const [config] = await db
        .insert(userConfigs)
        .values({
          userId: params.userId,
          language: body.language,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: userConfigs.userId,
          set: { language: body.language, updatedAt: now },
        })
        .returning({ language: userConfigs.language });

      return config;
    },
    {
      params: t.Object({ userId: t.String() }),
      body: userConfigSchema(),
      response: userConfigSchema(),
    },
  );
}
