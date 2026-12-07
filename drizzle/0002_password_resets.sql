CREATE TABLE `password_resets` (
	`student_id` text PRIMARY KEY NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`student_id`) REFERENCES `members`(`student_id`) ON UPDATE no action ON DELETE cascade
);
