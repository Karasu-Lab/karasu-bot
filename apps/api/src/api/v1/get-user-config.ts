import { eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "@/api/db/client";
import { userConfigs } from "@/api/db/schema";
import { userConfigSchema } from "@/shared/user-config";

export function getUserConfigRoute() {
  return new Elysia().get(
    "/users/:userId/config",
    async ({ params }) => {
      const [config] = await db
        .select({ language: userConfigs.language })
        .from(userConfigs)
        .where(eq(userConfigs.userId, params.userId))
        .limit(1);

      return config ?? userConfigSchema().parse({});
    },
    {
      params: t.Object({ userId: t.String() }),
      response: userConfigSchema(),
    },
  );
}
