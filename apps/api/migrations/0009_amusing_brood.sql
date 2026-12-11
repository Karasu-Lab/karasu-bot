PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_game_activity_events` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`game_id` text NOT NULL,
	`event_type` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_game_activity_events`("id", "user_id", "game_id", "event_type", "created_at") SELECT lower(hex(randomblob(12))), "user_id", "game_id", "event_type", "created_at" FROM `game_activity_events`;--> statement-breakpoint
DROP TABLE `game_activity_events`;--> statement-breakpoint
ALTER TABLE `__new_game_activity_events` RENAME TO `game_activity_events`;--> statement-breakpoint
PRAGMA foreign_keys=ON;