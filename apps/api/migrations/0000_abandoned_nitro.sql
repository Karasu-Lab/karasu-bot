CREATE TABLE `game_activity_events` (
	`user_id` text PRIMARY KEY NOT NULL,
	`game_id` text NOT NULL,
	`event_type` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `games` (
	`id` text PRIMARY KEY NOT NULL,
	`discord_game_id` text NOT NULL,
	`title` text NOT NULL,
	`icon_url` text,
	`description` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `games_discord_game_id_unique` ON `games` (`discord_game_id`);