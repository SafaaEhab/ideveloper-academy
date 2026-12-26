-- Many-to-many student group memberships. Additive and reversible:
-- the legacy academy_students.groupId column is kept for compatibility and is
-- never dropped or truncated by this migration.
CREATE TABLE IF NOT EXISTS `academy_student_groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`groupId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `academy_student_groups_id` PRIMARY KEY(`id`),
	CONSTRAINT `student_group_membership_unique` UNIQUE(`studentId`,`groupId`)
);--> statement-breakpoint
CREATE INDEX `student_group_membership_group` ON `academy_student_groups` (`groupId`);--> statement-breakpoint
CREATE INDEX `student_group_membership_student` ON `academy_student_groups` (`studentId`);--> statement-breakpoint
-- Preserve every current single-group membership. INSERT IGNORE + the unique
-- (studentId, groupId) index makes a re-run harmless.
INSERT IGNORE INTO `academy_student_groups` (`studentId`, `groupId`, `createdAt`)
SELECT `id`, `groupId`, COALESCE(`createdAt`, NOW())
FROM `academy_students`
WHERE `groupId` IS NOT NULL;
