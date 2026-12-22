ALTER TABLE `access_requests` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `academy_assignment_submissions` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `academy_assignments` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_assignments` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `academy_course_offerings` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_course_offerings` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `academy_course_plans` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_course_waiting_list` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_course_waiting_list` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `curriculum_curricula` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_group_sessions` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `academy_leads` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_quiz_attempts` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_registration_requests` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_registration_requests` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `academy_session_exceptions` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `academy_student_courses` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_student_evaluations` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `academy_subscriptions` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10') NOT NULL;--> statement-breakpoint
ALTER TABLE `user_credentials` MODIFY COLUMN `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;