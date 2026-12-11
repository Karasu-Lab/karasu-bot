import { createId } from "@paralleldrive/cuid2";
import {
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { GameActivityEventType } from "@/shared/game-activity";

export const games = sqliteTable("games", {
  id: text("id").primaryKey().$defaultFn(createId),
  discordGameId: text("discord_game_id").notNull().unique(),
  title: text("title").notNull(),
  iconUrl: text("icon_url"),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  deletedAt: integer("deleted_at", { mode: "timestamp_ms" }),
});

export const gameActivityEvents = sqliteTable(
  "game_activity_events",
  {
    userId: text("user_id").notNull(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id),
    eventType: text("event_type", {
      enum: [GameActivityEventType.START, GameActivityEventType.END],
    }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [primaryKey({ columns: [table.userId, table.createdAt] })],
);

export const activityLogs = sqliteTable("activity_log", {
  id: text("id").primaryKey().$defaultFn(createId),
  context: text("context", { mode: "json" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const gamePlayRecords = sqliteTable("game_play_record", {
  id: text("id").primaryKey().$defaultFn(createId),
  gameId: text("game_id")
    .notNull()
    .references(() => games.id),
  userId: text("user_id").notNull(),
  playSeconds: integer("play_seconds").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
