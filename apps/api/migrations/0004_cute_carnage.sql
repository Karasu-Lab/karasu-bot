CREATE TABLE `game_metadatas` (
	`id` text PRIMARY KEY NOT NULL,
	`game_id` text NOT NULL,
	`language` text NOT NULL,
	`title` text NOT NULL,
	`icon_url` text,
	`description` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `game_metadatas_game_id_language_unique` ON `game_metadatas` (`game_id`,`language`);--> statement-breakpoint
CREATE TABLE `__new_games` (
	`id` text PRIMARY KEY NOT NULL,
	`discord_game_id` text,
	`title` text NOT NULL,
	`icon_url` text,
	`description` text,
	`language` text NOT NULL,
	`parent_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`parent_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_games`("id", "discord_game_id", "title", "icon_url", "description", "language", "parent_id", "created_at", "updated_at", "deleted_at") SELECT "id", "discord_game_id", "title", "icon_url", "description", 'en', NULL, "created_at", "updated_at", "deleted_at" FROM `games`;--> statement-breakpoint
CREATE TABLE `__backup_game_activity_events` AS SELECT * FROM `game_activity_events`;--> statement-breakpoint
CREATE TABLE `__backup_game_play_record` AS SELECT * FROM `game_play_record`;--> statement-breakpoint
DROP TABLE `game_activity_events`;--> statement-breakpoint
DROP TABLE `game_play_record`;--> statement-breakpoint
DROP TABLE `games`;--> statement-breakpoint
ALTER TABLE `__new_games` RENAME TO `games`;--> statement-breakpoint
CREATE UNIQUE INDEX `games_discord_game_id_unique` ON `games` (`discord_game_id`);--> statement-breakpoint
CREATE TABLE `game_activity_events` (
	`user_id` text NOT NULL,
	`game_id` text NOT NULL,
	`event_type` text NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `created_at`),
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `game_play_record` (
	`id` text PRIMARY KEY NOT NULL,
	`game_id` text NOT NULL,
	`user_id` text NOT NULL,
	`play_seconds` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `game_activity_events`("user_id", "game_id", "event_type", "created_at") SELECT "user_id", "game_id", "event_type", "created_at" FROM `__backup_game_activity_events`;--> statement-breakpoint
INSERT INTO `game_play_record`("id", "game_id", "user_id", "play_seconds", "created_at") SELECT "id", "game_id", "user_id", "play_seconds", "created_at" FROM `__backup_game_play_record`;--> statement-breakpoint
DROP TABLE `__backup_game_activity_events`;--> statement-breakpoint
DROP TABLE `__backup_game_play_record`;--> statement-breakpoint
INSERT INTO `game_metadatas`("id", "game_id", "language", "title", "icon_url", "description", "created_at", "updated_at") SELECT lower(hex(randomblob(12))), "id", "language", "title", "icon_url", "description", "created_at", "updated_at" FROM `games`;
