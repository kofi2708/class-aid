-- ========================================
-- QUICK START: ADD CONTENT TO A CLASS
-- ========================================
-- This is the SIMPLEST way to add content after assigning users

-- Replace these throughout:
-- 'Form 1' → Your class name
-- Update teacher names, subjects, times as needed

-- ========================================
-- STEP 1: ADD TEACHERS TO THE CLASS
-- ========================================

-- Use existing teachers (from the fancy_flower migration)
-- Assign them to Form 1
INSERT INTO public.class_teachers (class_id, teacher_id, subject, is_class_teacher)
VALUES 
    ((SELECT id FROM classes WHERE name = 'Form 1'), (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson'), 'Mathematics', true),
    ((SELECT id FROM classes WHERE name = 'Form 1'), (SELECT id FROM teachers WHERE name = 'Mr. David Mensah'), 'Physics', false),
    ((SELECT id FROM classes WHERE name = 'Form 1'), (SELECT id FROM teachers WHERE name = 'Dr. Grace Asante'), 'Chemistry', false),
    ((SELECT id FROM classes WHERE name = 'Form 1'), (SELECT id FROM teachers WHERE name = 'Mr. Emmanuel Osei'), 'Biology', false);

-- ========================================
-- STEP 2: CREATE WEEKLY SCHEDULE
-- ========================================

-- Get the user_id for teachers from profiles table
-- Then create schedules (using actual user_id from profiles, not teachers table id)

-- First, let's check teacher user_ids:
-- SELECT user_id, full_name, subject FROM profiles WHERE role = 'teacher';

-- Create a simple week schedule (Monday to Friday)
-- NOTE: teacher_id should be the user_id from profiles table, not teachers table id

-- For now, let's use a placeholder approach:
-- You'll need to replace 'TEACHER-USER-ID' with actual user_ids from profiles table

-- Monday Schedule
-- INSERT INTO public.class_schedules (class_id, subject, teacher_id, day_of_week, start_time, end_time, is_recurring)
-- VALUES 
--     ((SELECT id FROM classes WHERE name = 'Form 1'), 'Mathematics', 'MATH-TEACHER-USER-ID', 'monday', '08:00', '09:30', true),
--     ((SELECT id FROM classes WHERE name = 'Form 1'), 'Physics', 'PHYSICS-TEACHER-USER-ID', 'monday', '10:00', '11:30', true);

-- ========================================
-- STEP 3: ADD WHATSAPP GROUPS
-- ========================================

-- Create WhatsApp groups for the class
INSERT INTO public.class_whatsapp_groups (class_id, group_name, group_link, group_type, subject)
VALUES 
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Form 1 General', 'https://chat.whatsapp.com/form1-general', 'general', NULL),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Form 1 Mathematics', 'https://chat.whatsapp.com/form1-math', 'subject_specific', 'Mathematics'),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Form 1 Announcements', 'https://chat.whatsapp.com/form1-announcements', 'announcements', NULL);

-- ========================================
-- VERIFY YOUR SETUP
-- ========================================

-- Check everything for Form 1
SELECT 'Teachers:' as section;
SELECT t.name, ct.subject 
FROM class_teachers ct 
JOIN teachers t ON ct.teacher_id = t.id 
JOIN classes c ON ct.class_id = c.id 
WHERE c.name = 'Form 1';

SELECT 'Schedules:' as section;
SELECT day_of_week, subject, start_time, end_time 
FROM class_schedules cs
JOIN classes c ON cs.class_id = c.id
WHERE c.name = 'Form 1'
ORDER BY day_of_week, start_time;

SELECT 'WhatsApp Groups:' as section;
SELECT group_name, group_type, group_link
FROM class_whatsapp_groups cwg
JOIN classes c ON cwg.class_id = c.id
WHERE c.name = 'Form 1';

SELECT 'Students:' as section;
SELECT full_name, email, has_paid
FROM profiles p
JOIN classes c ON p.class_id = c.id
WHERE c.name = 'Form 1';

-- Done! Students in Form 1 will now see:
-- ✅ Their class schedules in the Schedules tab
-- ✅ Their teachers in the Reachout tab
-- ✅ Their WhatsApp groups in the Reachout tab
