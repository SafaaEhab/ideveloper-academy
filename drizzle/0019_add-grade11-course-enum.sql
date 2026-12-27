-- Add the Grade 11 course key to every course-bearing enum.
-- Additive only: existing Grade10 rows and every other row stay unchanged.
ALTER TABLE `academy_assignments` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_course_offerings` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_course_plans` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_course_waiting_list` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `curriculum_curricula` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_leads` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_quiz_attempts` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_registration_requests` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_student_courses` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;--> statement-breakpoint
ALTER TABLE `academy_subscriptions` MODIFY COLUMN `course` enum('Scratch','Robotics','Web','Python','Grade10','Grade11') NOT NULL;
