import { Elysia } from "elysia";
import { node } from "@elysiajs/node";
import { env } from "@/api/env";
import { pipeline } from "@/api/pipeline";
import { healthCheck } from "@/api/api/v1/health-check";
import { gameActivityEventsRoute } from "@/api/api/v1/game-activity-events";
import { gamePlaytimeRankingRoute } from "@/api/api/v1/game-playtime-ranking";
import { gamesRoute } from "@/api/api/v1/games";
import { gamesMetadataRoute } from "@/api/api/v1/games-metadata";
import { getUserConfigRoute } from "@/api/api/v1/get-user-config";
import { updateUserConfigRoute } from "@/api/api/v1/update-user-config";
import { version } from "@/api/api/version";

new Elysia({ adapter: node() })
  .use(pipeline)
  .group("/api", (api) =>
    api
      .use(version)
      .group("/v1", (v1) =>
        v1
          .use(healthCheck)
          .use(gameActivityEventsRoute())
          .use(gamesRoute())
          .use(gamesMetadataRoute())
          .use(getUserConfigRoute())
          .use(updateUserConfigRoute())
          .use(gamePlaytimeRankingRoute()),
      ),
  )
  .listen(env.PORT);

console.log(`Listening on http://localhost:${env.PORT}`);
