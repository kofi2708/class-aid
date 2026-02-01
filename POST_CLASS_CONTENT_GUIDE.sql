-- ========================================
-- POSTING CONTENT FOR CLASSES - COMPLETE GUIDE
-- ========================================

-- After assigning users to classes, you need to add content for each class.
-- This includes: Teachers, Schedules, and WhatsApp Groups

-- ========================================
-- STEP 1: ADD TEACHERS TO A CLASS
-- ========================================

-- First, view existing teachers
SELECT 
    '👨‍🏫 All Available Teachers:' as info,
    id as teacher_id,
    name,
    subject,
    whatsapp_number,
    is_online
FROM public.teachers
ORDER BY subject;

-- Create a new teacher (if needed)
-- INSERT INTO public.teachers (name, subject, whatsapp_number, avatar_url, is_online, description)
-- VALUES (
--     'Mr. John Doe',                          -- Teacher name
--     'Mathematics',                            -- Subject they teach
--     '+233501234567',                         -- WhatsApp number
--     '👨‍🏫',                                   -- Avatar emoji
--     true,                                     -- Is online status
--     'Experienced Mathematics teacher'        -- Description
-- );

-- Now assign a teacher to a specific class
-- First, get the teacher_id and class_id you need

-- View classes again
SELECT id, name FROM public.classes;

-- Assign teacher to class (creates a class_teacher relationship)
-- INSERT INTO public.class_teachers (class_id, teacher_id, subject, is_class_teacher, contact_number, whatsapp_link)
-- VALUES (
--     'CLASS-ID-HERE',           -- The class UUID
--     'TEACHER-ID-HERE',         -- The teacher UUID
--     'Mathematics',             -- Subject they teach for this class
--     true,                      -- Is this their main class? (class teacher)
--     '+233 50 123 4567',        -- Teacher's contact number (optional)
--     'https://wa.me/233501234567'  -- WhatsApp link (optional)
-- );

-- Example: Assign Mrs. Sarah Johnson to Form 1 class with contact info
-- INSERT INTO public.class_teachers (class_id, teacher_id, subject, is_class_teacher, contact_number, whatsapp_link)
-- VALUES (
--     (SELECT id FROM classes WHERE name = 'Form 1'),
--     (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson'),
--     'Mathematics',
--     true,
--     '+233 50 123 4567',
--     'https://wa.me/233501234567'
-- );

-- ========================================
-- STEP 2: CREATE CLASS SCHEDULES/TIMETABLE
-- ========================================

-- Add a class schedule (when the class meets for a subject)
-- INSERT INTO public.class_schedules (
--     class_id, 
--     subject, 
--     teacher_id, 
--     day_of_week, 
--     start_time, 
--     end_time,
--     is_recurring,
--     meeting_link
-- )
-- VALUES (
--     'CLASS-ID-HERE',           -- The class UUID
--     'Mathematics',             -- Subject name
--     'TEACHER-ID-HERE',         -- Teacher UUID
--     'monday',                  -- Day: monday, tuesday, wednesday, thursday, friday, saturday, sunday
--     '08:00',                   -- Start time (24-hour format)
--     '09:30',                   -- End time (24-hour format)
--     true,                      -- Repeats every week?
--     'https://zoom.us/j/123456789'  -- Zoom/Google Meet link (optional, NULL for in-person)
-- );

-- Example: Add Form 1 Mathematics schedule for Monday (with Zoom link)
-- INSERT INTO public.class_schedules (
--     class_id, 
--     subject, 
--     teacher_id, 
--     day_of_week, 
--     start_time, 
--     end_time,
--     is_recurring,
--     meeting_link
-- )
-- VALUES (
--     (SELECT id FROM classes WHERE name = 'Form 1'),
--     'Mathematics',
--     (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson'),
--     'monday',
--     '08:00',
--     '09:30',
--     true,
--     'https://zoom.us/j/1234567890'
-- );

-- Example: In-person class (no meeting link)
-- INSERT INTO public.class_schedules (
--     class_id, 
--     subject, 
--     teacher_id, 
--     day_of_week, 
--     start_time, 
--     end_time,
--     is_recurring,
--     meeting_link
-- )
-- VALUES (
--     (SELECT id FROM classes WHERE name = 'Form 1'),
--     'Physics',
--     (SELECT id FROM teachers WHERE name = 'Mr. David Mensah'),
--     'monday',
--     '10:00',
--     '11:30',
--     true,
--     NULL  -- No meeting link for in-person class
-- );

-- Add multiple schedules for a week (Form 1 example)
-- Monday: Mathematics
-- INSERT INTO public.class_schedules (class_id, subject, teacher_id, day_of_week, start_time, end_time, is_recurring)
-- VALUES ((SELECT id FROM classes WHERE name = 'Form 1'), 'Mathematics', (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson'), 'monday', '08:00', '09:30', true);

-- Monday: Physics
-- INSERT INTO public.class_schedules (class_id, subject, teacher_id, day_of_week, start_time, end_time, is_recurring)
-- VALUES ((SELECT id FROM classes WHERE name = 'Form 1'), 'Physics', (SELECT id FROM teachers WHERE name = 'Mr. David Mensah'), 'monday', '10:00', '11:30', true);

-- Tuesday: Chemistry
-- INSERT INTO public.class_schedules (class_id, subject, teacher_id, day_of_week, start_time, end_time, is_recurring)
-- VALUES ((SELECT id FROM classes WHERE name = 'Form 1'), 'Chemistry', (SELECT id FROM teachers WHERE name = 'Dr. Grace Asante'), 'tuesday', '08:00', '09:30', true);

-- ========================================
-- STEP 3: ADD WHATSAPP GROUPS FOR CLASS
-- ========================================

-- Add a WhatsApp group for the class
-- INSERT INTO public.class_whatsapp_groups (
--     class_id,
--     group_name,
--     group_link,
--     group_type,
--     subject
-- )
-- VALUES (
--     'CLASS-ID-HERE',                              -- The class UUID
--     'Form 1 General Group',                       -- Group name
--     'https://chat.whatsapp.com/your-invite-link', -- WhatsApp invite link
--     'general',                                    -- Type: 'general', 'subject_specific', 'announcements'
--     NULL                                          -- Subject (NULL for general groups)
-- );

-- Example: Add general group for Form 1
-- INSERT INTO public.class_whatsapp_groups (class_id, group_name, group_link, group_type)
-- VALUES (
--     (SELECT id FROM classes WHERE name = 'Form 1'),
--     'Form 1 General Discussion',
--     'https://chat.whatsapp.com/form1-general',
--     'general'
-- );

-- Example: Add subject-specific group for Form 1 Mathematics
-- INSERT INTO public.class_whatsapp_groups (class_id, group_name, group_link, group_type, subject)
-- VALUES (
--     (SELECT id FROM classes WHERE name = 'Form 1'),
--     'Form 1 Mathematics Study Group',
--     'https://chat.whatsapp.com/form1-math',
--     'subject_specific',
--     'Mathematics'
-- );

-- Example: Add announcements group for Form 1
-- INSERT INTO public.class_whatsapp_groups (class_id, group_name, group_link, group_type)
-- VALUES (
--     (SELECT id FROM classes WHERE name = 'Form 1'),
--     'Form 1 Announcements',
--     'https://chat.whatsapp.com/form1-announcements',
--     'announcements'
-- );

-- ========================================
-- STEP 4: VERIFY YOUR CLASS CONTENT
-- ========================================

-- View all content for a specific class
SELECT 
    '📚 Form 1 Complete Setup:' as info;

-- Teachers assigned to Form 1
SELECT 
    '👨‍🏫 Form 1 Teachers:' as section,
    t.name as teacher_name,
    ct.subject,
    t.whatsapp_number,
    ct.is_class_teacher
FROM public.class_teachers ct
JOIN public.teachers t ON ct.teacher_id = t.id
JOIN public.classes c ON ct.class_id = c.id
WHERE c.name = 'Form 1';

-- Schedules for Form 1
SELECT 
    '📅 Form 1 Weekly Schedule:' as section,
    cs.day_of_week,
    cs.subject,
    cs.start_time,
    cs.end_time,
    p.full_name as teacher_name
FROM public.class_schedules cs
JOIN public.profiles p ON cs.teacher_id = p.user_id
JOIN public.classes c ON cs.class_id = c.id
WHERE c.name = 'Form 1'
ORDER BY 
    CASE cs.day_of_week
        WHEN 'monday' THEN 1
        WHEN 'tuesday' THEN 2
        WHEN 'wednesday' THEN 3
        WHEN 'thursday' THEN 4
        WHEN 'friday' THEN 5
        WHEN 'saturday' THEN 6
        WHEN 'sunday' THEN 7
    END,
    cs.start_time;

-- WhatsApp groups for Form 1
SELECT 
    '💬 Form 1 WhatsApp Groups:' as section,
    cwg.group_name,
    cwg.group_type,
    cwg.subject,
    cwg.group_link
FROM public.class_whatsapp_groups cwg
JOIN public.classes c ON cwg.class_id = c.id
WHERE c.name = 'Form 1';

-- Students in Form 1
SELECT 
    '👥 Form 1 Students:' as section,
    p.full_name,
    p.email,
    p.contact_number,
    p.school,
    p.has_paid
FROM public.profiles p
JOIN public.classes c ON p.class_id = c.id
WHERE c.name = 'Form 1'
ORDER BY p.full_name;

-- ========================================
-- COMPLETE EXAMPLE: SETUP FORM 1 CLASS
-- ========================================

-- This is a complete example of setting up Form 1 with everything

-- Uncomment and run these queries to fully set up Form 1:

/*
-- 1. Assign existing teachers to Form 1
INSERT INTO public.class_teachers (class_id, teacher_id, subject, is_class_teacher)
VALUES 
    ((SELECT id FROM classes WHERE name = 'Form 1'), (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson'), 'Mathematics', true),
    ((SELECT id FROM classes WHERE name = 'Form 1'), (SELECT id FROM teachers WHERE name = 'Mr. David Mensah'), 'Physics', false),
    ((SELECT id FROM classes WHERE name = 'Form 1'), (SELECT id FROM teachers WHERE name = 'Dr. Grace Asante'), 'Chemistry', false),
    ((SELECT id FROM classes WHERE name = 'Form 1'), (SELECT id FROM teachers WHERE name = 'Mr. Emmanuel Osei'), 'Biology', false);

-- 2. Create full week schedule for Form 1
INSERT INTO public.class_schedules (class_id, subject, teacher_id, day_of_week, start_time, end_time, is_recurring)
VALUES 
    -- Monday
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Mathematics', (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson' LIMIT 1), 'monday', '08:00', '09:30', true),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Physics', (SELECT id FROM teachers WHERE name = 'Mr. David Mensah' LIMIT 1), 'monday', '10:00', '11:30', true),
    -- Tuesday
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Chemistry', (SELECT id FROM teachers WHERE name = 'Dr. Grace Asante' LIMIT 1), 'tuesday', '08:00', '09:30', true),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Biology', (SELECT id FROM teachers WHERE name = 'Mr. Emmanuel Osei' LIMIT 1), 'tuesday', '10:00', '11:30', true),
    -- Wednesday
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Mathematics', (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson' LIMIT 1), 'wednesday', '08:00', '09:30', true),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Physics', (SELECT id FROM teachers WHERE name = 'Mr. David Mensah' LIMIT 1), 'wednesday', '10:00', '11:30', true),
    -- Thursday
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Chemistry', (SELECT id FROM teachers WHERE name = 'Dr. Grace Asante' LIMIT 1), 'thursday', '08:00', '09:30', true),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Biology', (SELECT id FROM teachers WHERE name = 'Mr. Emmanuel Osei' LIMIT 1), 'thursday', '10:00', '11:30', true),
    -- Friday
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Mathematics', (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson' LIMIT 1), 'friday', '08:00', '09:30', true);

-- 3. Create WhatsApp groups for Form 1
INSERT INTO public.class_whatsapp_groups (class_id, group_name, group_link, group_type, subject)
VALUES 
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Form 1 General Discussion', 'https://chat.whatsapp.com/form1-general', 'general', NULL),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Form 1 Mathematics', 'https://chat.whatsapp.com/form1-math', 'subject_specific', 'Mathematics'),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Form 1 Science', 'https://chat.whatsapp.com/form1-science', 'subject_specific', 'Science'),
    ((SELECT id FROM classes WHERE name = 'Form 1'), 'Form 1 Announcements', 'https://chat.whatsapp.com/form1-announcements', 'announcements', NULL);
*/

-- ========================================
-- QUICK REFERENCE QUERIES
-- ========================================

-- Delete a schedule
-- DELETE FROM public.class_schedules WHERE id = 'SCHEDULE-ID-HERE';

-- Update a schedule time
-- UPDATE public.class_schedules 
-- SET start_time = '09:00', end_time = '10:30'
-- WHERE id = 'SCHEDULE-ID-HERE';

-- Add or update meeting link for a schedule
-- UPDATE public.class_schedules 
-- SET meeting_link = 'https://zoom.us/j/1234567890'
-- WHERE id = 'SCHEDULE-ID-HERE';

-- Remove meeting link (convert to in-person class)
-- UPDATE public.class_schedules 
-- SET meeting_link = NULL
-- WHERE id = 'SCHEDULE-ID-HERE';

-- Update meeting link for all Monday Mathematics classes
-- UPDATE public.class_schedules 
-- SET meeting_link = 'https://zoom.us/j/1234567890'
-- WHERE subject = 'Mathematics' AND day_of_week = 'monday';

-- Remove teacher from class
-- DELETE FROM public.class_teachers 
-- WHERE class_id = 'CLASS-ID' AND teacher_id = 'TEACHER-ID';

-- Update WhatsApp group link
-- UPDATE public.class_whatsapp_groups 
-- SET group_link = 'https://chat.whatsapp.com/new-link'
-- WHERE id = 'GROUP-ID-HERE';

SELECT '
========================================
📝 QUICK WORKFLOW SUMMARY
========================================

AFTER ASSIGNING USERS TO A CLASS:
---------------------------------

STEP 1: ADD TEACHERS
   → Use existing teachers from teachers table
   → Or create new teachers with INSERT
   → Assign teachers to class using class_teachers table
   
STEP 2: CREATE TIMETABLE
   → Add schedules to class_schedules table
   → Specify day, time, subject, teacher
   → Students will see these in the Schedules tab
   
STEP 3: ADD WHATSAPP GROUPS
   → Create groups in class_whatsapp_groups table
   → Types: general, subject_specific, announcements
   → Students will see these in the Reachout tab
   
STEP 4: VERIFY
   → Run the verification queries above
   → Check that teachers, schedules, and groups appear
   → Students in that class will now see all content!

========================================
🎯 WHAT STUDENTS SEE:
========================================

Schedules Tab:
   → Only sees schedules for THEIR assigned class
   → Filtered by class_id automatically

Reachout Tab:
   → Only sees teachers assigned to THEIR class
   → Only sees WhatsApp groups for THEIR class
   → All filtered by class_id

Different classes = Different content! ✅

========================================
' as summary;
