ALTER TABLE `users`
  MODIFY COLUMN `role` enum('user','admin','instructor','reception') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `academy_lead_staff`
  MODIFY COLUMN `canRecordPayments` tinyint(1) NOT NULL DEFAULT 0,
  MODIFY COLUMN `canManageSubscriptions` tinyint(1) NOT NULL DEFAULT 0;--> statement-breakpoint
ALTER TABLE `academy_students`
  ADD COLUMN `archivedAt` timestamp NULL;
