-- Ready-to-edit default message templates (Phase 2).
-- Data-only migration: the academy_message_templates table already exists.
-- INSERT IGNORE keeps any template the admin already created or edited.
INSERT IGNORE INTO `academy_message_templates`
  (`name`, `category`, `body`, `variables`, `language`, `metaCategory`, `metaStatus`, `active`)
VALUES
  (
    'ترحيب',
    'welcome',
    'مرحباً {{student_name}}،\nأهلاً بك في كورس {{course_name}} في iDeveloper Academy. سعداء بانضمامك إلينا!',
    '["student_name","course_name"]',
    'ar',
    'utility',
    'pending',
    1
  ),
  (
    'تذكير موعد',
    'class_reminder',
    'مرحباً {{student_name}}،\nنذكّرك بموعد حصة كورس {{course_name}}: {{class_schedule}}.\nنراك قريباً في iDeveloper Academy.',
    '["student_name","course_name","class_schedule"]',
    'ar',
    'utility',
    'pending',
    1
  ),
  (
    'مصاريف',
    'payment_reminder',
    'مرحباً {{student_name}}،\nتذكير بخصوص مصاريف كورس {{course_name}}. المبلغ المستحق: {{amount_due}}.\nيرجى السداد في أقرب وقت. iDeveloper Academy',
    '["student_name","course_name","amount_due"]',
    'ar',
    'utility',
    'pending',
    1
  ),
  (
    'متابعة عميل',
    'lead_follow_up',
    'مرحباً {{student_name}}،\nنود متابعة طلبك بخصوص كورس {{course_name}}. لو عندك أي استفسار، يسعدنا مساعدتك.\n iDeveloper Academy',
    '["student_name","course_name"]',
    'ar',
    'marketing',
    'pending',
    1
  );
