ALTER TABLE `academy_assignments`
  MODIFY COLUMN `maxGrade` int NOT NULL DEFAULT 10,
  ADD COLUMN `submissionType` enum('python_code','text','file') NOT NULL DEFAULT 'text',
  ADD COLUMN `status` enum('draft','published') NOT NULL DEFAULT 'published',
  ADD COLUMN `publishedAt` timestamp NULL,
  ADD COLUMN `notifyParent` tinyint(1) NOT NULL DEFAULT 0,
  ADD COLUMN `targetMode` enum('group','students') NOT NULL DEFAULT 'group',
  ADD COLUMN `targetStudentIds` text NULL,
  ADD COLUMN `sourceLessonId` varchar(80) NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `assignment_group_lesson` ON `academy_assignments` (`groupId`,`course`,`sourceLessonId`);--> statement-breakpoint
ALTER TABLE `academy_assignment_submissions`
  MODIFY COLUMN `status` enum('submitted','graded','returned') NOT NULL DEFAULT 'submitted',
  ADD COLUMN `lineComments` text NULL;--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `academy_assignment_attachments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `assignmentId` int NOT NULL,
  `kind` enum('image','file') NOT NULL DEFAULT 'file',
  `originalName` varchar(255) NOT NULL,
  `mimeType` varchar(120) NOT NULL,
  `size` int NOT NULL,
  `dataBase64` longtext NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `assignment_attachment_assignment` (`assignmentId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
