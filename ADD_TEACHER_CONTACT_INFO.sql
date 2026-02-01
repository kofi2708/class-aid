-- ========================================
-- ADD TEACHER CONTACT INFO TO CLASSES
-- ========================================
-- Run this in Supabase SQL Editor

-- ========================================
-- STEP 1: ADD THE COLUMNS (Run this first!)
-- ========================================

ALTER TABLE class_teachers 
ADD COLUMN IF NOT EXISTS contact_number text;

ALTER TABLE class_teachers 
ADD COLUMN IF NOT EXISTS whatsapp_link text;

-- Verify columns were added
SELECT 
    '✅ Columns added successfully!' as status,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name = 'class_teachers' 
  AND column_name IN ('contact_number', 'whatsapp_link');

-- ========================================
-- STEP 2: ADD CONTACT INFO TO TEACHERS
-- ========================================

-- View current teacher assignments
SELECT 
    ct.id,
    c.name as class_name,
    t.name as teacher_name,
    ct.subject,
    ct.contact_number,
    ct.whatsapp_link
FROM class_teachers ct
JOIN classes c ON ct.class_id = c.id
JOIN teachers t ON ct.teacher_id = t.id
ORDER BY c.name, ct.subject;

-- ========================================
-- OPTION A: Add when assigning teacher to class
-- ========================================

-- When you assign a teacher to a class, include contact info:
/*
INSERT INTO class_teachers (
    class_id, 
    teacher_id, 
    subject, 
    is_class_teacher,
    contact_number,
    whatsapp_link
)
VALUES (
    (SELECT id FROM classes WHERE name = 'Form 1'),
    (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson'),
    'Mathematics',
    true,
    '+233501234567',  -- ← Teacher's phone number
    'https://wa.me/233501234567'  -- ← WhatsApp link
);
*/

-- ========================================
-- OPTION B: Update existing teacher assignments
-- ========================================

-- Update contact info for a specific teacher in a specific class
/*
UPDATE class_teachers 
SET 
    contact_number = '+233501234567',
    whatsapp_link = 'https://wa.me/233501234567'
WHERE id = 'CLASS-TEACHER-RELATION-ID';
*/

-- Example: Update Mrs. Sarah Johnson's contact for Form 1
/*
UPDATE class_teachers 
SET 
    contact_number = '+233501234567',
    whatsapp_link = 'https://wa.me/233501234567'
WHERE class_id = (SELECT id FROM classes WHERE name = 'Form 1')
  AND teacher_id = (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson');
*/

-- ========================================
-- OPTION C: Bulk update all classes for a teacher
-- ========================================

-- If a teacher teaches multiple classes, update all at once:
/*
UPDATE class_teachers 
SET 
    contact_number = '+233501234567',
    whatsapp_link = 'https://wa.me/233501234567'
WHERE teacher_id = (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson');
*/

-- ========================================
-- WHATSAPP LINK FORMATS
-- ========================================

-- Format 1: Basic WhatsApp link (recommended)
-- https://wa.me/233501234567

-- Format 2: With pre-filled message
-- https://wa.me/233501234567?text=Hello%20Teacher

-- Format 3: WhatsApp Business link
-- https://api.whatsapp.com/send?phone=233501234567

-- ⚠️ IMPORTANT: Remove + and spaces from phone numbers in links
-- ✅ CORRECT: https://wa.me/233501234567
-- ❌ WRONG: https://wa.me/+233 50 123 4567

-- ========================================
-- COMPLETE EXAMPLES
-- ========================================

-- Example 1: Add Form 1 Mathematics teacher with contact
/*
INSERT INTO class_teachers (
    class_id, 
    teacher_id, 
    subject, 
    is_class_teacher,
    contact_number,
    whatsapp_link
)
VALUES (
    (SELECT id FROM classes WHERE name = 'Form 1'),
    (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson'),
    'Mathematics',
    true,
    '+233 50 123 4567',  -- Display format (can have spaces)
    'https://wa.me/233501234567'  -- Link format (no spaces!)
);
*/

-- Example 2: Update all Form 1 teachers at once
/*
-- Mrs. Sarah Johnson - Mathematics
UPDATE class_teachers 
SET contact_number = '+233 50 123 4567', whatsapp_link = 'https://wa.me/233501234567'
WHERE class_id = (SELECT id FROM classes WHERE name = 'Form 1')
  AND subject = 'Mathematics';

-- Mr. David Mensah - Physics
UPDATE class_teachers 
SET contact_number = '+233 50 234 5678', whatsapp_link = 'https://wa.me/233502345678'
WHERE class_id = (SELECT id FROM classes WHERE name = 'Form 1')
  AND subject = 'Physics';

-- Dr. Grace Asante - Chemistry
UPDATE class_teachers 
SET contact_number = '+233 50 345 6789', whatsapp_link = 'https://wa.me/233503456789'
WHERE class_id = (SELECT id FROM classes WHERE name = 'Form 1')
  AND subject = 'Chemistry';
*/

-- ========================================
-- VERIFICATION
-- ========================================

-- Check which teachers have contact info
SELECT 
    c.name as class_name,
    t.name as teacher_name,
    ct.subject,
    CASE 
        WHEN ct.contact_number IS NOT NULL THEN '✅ Has phone'
        ELSE '❌ No phone'
    END as has_phone,
    CASE 
        WHEN ct.whatsapp_link IS NOT NULL THEN '✅ Has WhatsApp'
        ELSE '❌ No WhatsApp'
    END as has_whatsapp,
    ct.contact_number,
    ct.whatsapp_link
FROM class_teachers ct
JOIN classes c ON ct.class_id = c.id
JOIN teachers t ON ct.teacher_id = t.id
ORDER BY c.name, ct.subject;

-- Find teachers missing contact info
SELECT 
    '⚠️ Teachers Missing Contact Info:' as warning,
    c.name as class_name,
    t.name as teacher_name,
    ct.subject
FROM class_teachers ct
JOIN classes c ON ct.class_id = c.id
JOIN teachers t ON ct.teacher_id = t.id
WHERE ct.contact_number IS NULL OR ct.whatsapp_link IS NULL;

-- ========================================
-- WHAT STUDENTS SEE
-- ========================================

SELECT '
📱 IN THE APP (Reachout Tab):
------------------------------

✅ WHEN CONTACT INFO IS ADDED:
   Contact Number Field:
   → Shows by the mobile phone icon 📱
   → Displays the contact_number value
   → Example: "+233 50 123 4567"
   
   Chat on WhatsApp Button:
   → Green button with WhatsApp icon
   → When tapped, opens whatsapp_link
   → Takes student directly to teacher chat
   → No need to save number manually!

❌ WHEN NO CONTACT INFO:
   → Phone number section hidden
   → WhatsApp button hidden
   → Teacher card still shows, but no contact options

💡 BEST PRACTICE:
   → Always add both contact_number AND whatsapp_link
   → Use same phone number in both
   → Format phone for display: "+233 50 123 4567"
   → Format link without spaces: "https://wa.me/233501234567"

' as info;

-- ========================================
-- REMOVE CONTACT INFO (if needed)
-- ========================================

-- Remove contact info for a specific teacher-class relationship
/*
UPDATE class_teachers 
SET 
    contact_number = NULL,
    whatsapp_link = NULL
WHERE id = 'CLASS-TEACHER-RELATION-ID';
*/

-- ========================================
-- TROUBLESHOOTING
-- ========================================

-- Test WhatsApp links before adding to database
-- Open this in your browser first:
-- https://wa.me/233501234567

-- If it opens WhatsApp, the link is correct!
-- Then add it to database.

SELECT '
❓ COMMON ISSUES:
-----------------

Issue: "WhatsApp button doesn''t work"
Fix: Check link format - must start with https://wa.me/
     Remove spaces from phone number in link

Issue: "Phone number not showing"
Fix: Verify contact_number is not NULL
     Query: SELECT contact_number FROM class_teachers WHERE id=''X'';

Issue: "Wrong number showing"
Fix: Check which teacher-class relationship you updated
     Each teacher can have different contact per class

Issue: "Want to use same contact for all classes"
Fix: Use bulk update query with teacher_id filter

' as troubleshooting;
