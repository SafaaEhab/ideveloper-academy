-- Admin-only payment reminders stored on the student profile.
-- Additive migration: no existing table, column or row is removed.
ALTER TABLE `academy_students`
  ADD COLUMN `nextPaymentDate` varchar(10) NULL,
  ADD COLUMN `nextPaymentAmountMinor` int NULL,
  ADD COLUMN `nextPaymentNote` varchar(500) NULL;--> statement-breakpoint
CREATE INDEX `payment_reminder_due` ON `academy_students` (`nextPaymentDate`);
