import { createId } from "@paralleldrive/cuid2";
import { relations } from "drizzle-orm";
import {
  integer,
  primaryKey,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";
import { GameActivityEventType } from "@/shared/game-activity";
import { type Language, languageSchema } from "@/shared/language";

export const games = sqliteTable("games", {
  id: text("id").primaryKey().$defaultFn(createId),
  discordGameId: text("discord_game_id").unique(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  deletedAt: integer("deleted_at", { mode: "timestamp_ms" }),
});

export const gameMetadatas = sqliteTable(
  "game_metadatas",
  {
    id: text("id").primaryKey().$defaultFn(createId),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id),
    language: text("language", {
      enum: languageSchema().unwrap().options as [Language, ...Language[]],
    })
      .notNull()
      .$defaultFn(() => languageSchema().parse(undefined)),
    title: text("title").notNull(),
    iconUrl: text("icon_url"),
    description: text("description"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [unique().on(table.gameId, table.language)],
);

export const gamesRelations = relations(games, ({ many }) => ({
  metadatas: many(gameMetadatas),
}));

export const gameMetadatasRelations = relations(gameMetadatas, ({ one }) => ({
  game: one(games, {
    fields: [gameMetadatas.gameId],
    references: [games.id],
  }),
}));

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

export const userConfigs = sqliteTable("user_config", {
  id: text("id").primaryKey().$defaultFn(createId),
  userId: text("user_id").notNull().unique(),
  language: text("language", {
    enum: languageSchema().unwrap().options as [Language, ...Language[]],
  })
    .notNull()
    .$defaultFn(() => languageSchema().parse(undefined)),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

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
