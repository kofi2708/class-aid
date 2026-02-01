-- ========================================
-- ADD MEETING LINK TO CLASS SCHEDULES
-- ========================================
-- Run this in Supabase SQL Editor to add Zoom/Google Meet links

-- Add the meeting_link column
ALTER TABLE class_schedules 
ADD COLUMN IF NOT EXISTS meeting_link text;

-- Verify the column was added
SELECT 
    '✅ Column added successfully!' as status,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'class_schedules' 
  AND column_name = 'meeting_link';

-- ========================================
-- HOW TO USE THIS FEATURE
-- ========================================

-- 1. ADD MEETING LINK WHEN CREATING A SCHEDULE
-- Example: Create a virtual Mathematics class
/*
INSERT INTO class_schedules (
    class_id, 
    subject, 
    teacher_id, 
    day_of_week, 
    start_time, 
    end_time, 
    is_recurring,
    meeting_link
)
VALUES (
    (SELECT id FROM classes WHERE name = 'Form 1'),
    'Mathematics',
    'TEACHER-USER-ID-HERE',
    'monday',
    '08:00',
    '09:30',
    true,
    'https://zoom.us/j/1234567890'  -- ← Zoom link here
);
*/

-- 2. ADD MEETING LINK TO EXISTING SCHEDULE
-- Example: Update existing schedule with Zoom link
/*
UPDATE class_schedules 
SET meeting_link = 'https://zoom.us/j/1234567890'
WHERE id = 'SCHEDULE-ID-HERE';
*/

-- 3. FIND SCHEDULES WITHOUT MEETING LINKS
SELECT 
    cs.id,
    c.name as class_name,
    cs.subject,
    cs.day_of_week,
    cs.start_time,
    cs.end_time,
    CASE 
        WHEN cs.meeting_link IS NULL THEN '❌ No link (in-person)'
        ELSE '✅ Has link'
    END as status
FROM class_schedules cs
JOIN classes c ON cs.class_id = c.id
ORDER BY c.name, cs.day_of_week, cs.start_time;

-- 4. UPDATE ALL SCHEDULES FOR A SPECIFIC SUBJECT
-- Example: Add same Zoom link to all Mathematics classes
/*
UPDATE class_schedules 
SET meeting_link = 'https://zoom.us/j/math-recurring-link'
WHERE subject = 'Mathematics';
*/

-- 5. REMOVE MEETING LINK (convert back to in-person)
/*
UPDATE class_schedules 
SET meeting_link = NULL
WHERE id = 'SCHEDULE-ID-HERE';
*/

-- ========================================
-- WHAT HAPPENS IN THE APP
-- ========================================

SELECT '
📱 HOW IT WORKS IN THE APP:
----------------------------

✅ WHEN MEETING LINK IS ADDED:
   → "Join Class" button appears on schedule
   → Student clicks button
   → Opens Zoom/Google Meet automatically
   → Student joins virtual class

❌ WHEN NO MEETING LINK:
   → No "Join Class" button shows
   → Schedule displays as in-person class
   → Students attend physically

🔗 SUPPORTED LINKS:
   → Zoom: https://zoom.us/j/1234567890
   → Google Meet: https://meet.google.com/xxx-xxxx-xxx
   → Microsoft Teams: https://teams.microsoft.com/...
   → Any other meeting platform URL

💡 TIP: Use the same recurring Zoom link for 
    all instances of a subject to make it easier!

' as info;
