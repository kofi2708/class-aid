-- ========================================
-- CREATING CLASSES & ASSIGNING USERS
-- ========================================

-- ========================================
-- PART 1: CREATE NEW CLASSES
-- ========================================

-- Check existing classes first
SELECT 
    '📚 Current Classes:' as info,
    id,
    name,
    description,
    capacity,
    current_students,
    is_active
FROM public.classes
ORDER BY name;

-- Create Form 1 class (if doesn't exist)
INSERT INTO public.classes (name, description, capacity, is_active)
VALUES ('Form 1', 'Form 1 students', 50, true)
ON CONFLICT DO NOTHING;

-- Create Form 2 class (if doesn't exist)
INSERT INTO public.classes (name, description, capacity, is_active)
VALUES ('Form 2', 'Form 2 students', 50, true)
ON CONFLICT DO NOTHING;

-- Create Form 3 class (if doesn't exist)
INSERT INTO public.classes (name, description, capacity, is_active)
VALUES ('Form 3', 'Form 3 students', 50, true)
ON CONFLICT DO NOTHING;

-- Create a custom class (example)
-- INSERT INTO public.classes (name, description, capacity, is_active)
-- VALUES ('Advanced Science', 'Advanced Science program students', 30, true);

-- Verify classes were created
SELECT 
    '✅ All Classes Created:' as status,
    id as class_id,
    name,
    description,
    capacity
FROM public.classes
ORDER BY name;

-- ========================================
-- PART 2: VIEW USERS WHO NEED ASSIGNMENT
-- ========================================

-- See all unassigned users
SELECT 
    '👥 Users Waiting for Class Assignment:' as info,
    user_id,
    email,
    full_name,
    form,
    contact_number,
    school,
    course,
    has_paid,
    created_at
FROM public.profiles 
WHERE class_id IS NULL
ORDER BY created_at DESC;

-- See unassigned users by form level
SELECT 
    '📋 Form 1 Students (Unassigned):' as info,
    user_id,
    email,
    full_name,
    contact_number
FROM public.profiles 
WHERE form = 1 AND class_id IS NULL;

SELECT 
    '📋 Form 2 Students (Unassigned):' as info,
    user_id,
    email,
    full_name,
    contact_number
FROM public.profiles 
WHERE form = 2 AND class_id IS NULL;

SELECT 
    '📋 Form 3 Students (Unassigned):' as info,
    user_id,
    email,
    full_name,
    contact_number
FROM public.profiles 
WHERE form = 3 AND class_id IS NULL;

-- ========================================
-- PART 3: ASSIGN SINGLE USER TO CLASS
-- ========================================

-- STEP 1: Get the user_id from the query above
-- STEP 2: Get the class_id from the classes table
-- STEP 3: Run one of these commands:

-- Assign to Form 1 class
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 1')
-- WHERE user_id = 'PASTE-USER-ID-HERE';

-- Assign to Form 2 class
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 2')
-- WHERE user_id = 'PASTE-USER-ID-HERE';

-- Assign to Form 3 class
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 3')
-- WHERE user_id = 'PASTE-USER-ID-HERE';

-- ========================================
-- PART 4: BULK ASSIGN USERS TO CLASSES
-- ========================================

-- Automatically assign ALL Form 1 students to Form 1 class
-- (Run this if you want to assign all unassigned Form 1 students at once)
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 1')
-- WHERE form = 1 AND class_id IS NULL;

-- Automatically assign ALL Form 2 students to Form 2 class
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 2')
-- WHERE form = 2 AND class_id IS NULL;

-- Automatically assign ALL Form 3 students to Form 3 class
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 3')
-- WHERE form = 3 AND class_id IS NULL;

-- ========================================
-- PART 5: VERIFY ASSIGNMENTS
-- ========================================

-- Check all users and their class assignments
SELECT 
    '✅ All Users with Class Assignments:' as status,
    p.user_id,
    p.email,
    p.full_name,
    p.form,
    p.school,
    p.has_paid,
    c.name as assigned_class
FROM public.profiles p
LEFT JOIN public.classes c ON p.class_id = c.id
ORDER BY c.name, p.full_name;

-- Count students per class
SELECT 
    '📊 Student Count by Class:' as info,
    c.name as class_name,
    COUNT(p.user_id) as total_students,
    c.capacity,
    CASE 
        WHEN COUNT(p.user_id) >= c.capacity THEN '⚠️ Full'
        ELSE '✅ Available'
    END as status
FROM public.classes c
LEFT JOIN public.profiles p ON c.id = p.class_id
GROUP BY c.id, c.name, c.capacity
ORDER BY c.name;

-- See who still needs assignment
SELECT 
    '❌ Still Unassigned:' as status,
    COUNT(*) as total_unassigned
FROM public.profiles 
WHERE class_id IS NULL;

-- ========================================
-- PART 6: MANAGE EXISTING ASSIGNMENTS
-- ========================================

-- Move a user from one class to another
-- UPDATE public.profiles 
-- SET class_id = (SELECT id FROM classes WHERE name = 'Form 2')
-- WHERE user_id = 'USER-ID-HERE';

-- Remove user from class (if needed)
-- UPDATE public.profiles 
-- SET class_id = NULL
-- WHERE user_id = 'USER-ID-HERE';

-- Mark user as unpaid (if needed)
-- UPDATE public.profiles 
-- SET has_paid = false
-- WHERE user_id = 'USER-ID-HERE';

SELECT '
========================================
📚 QUICK SUMMARY
========================================

CREATING CLASSES:
-----------------
1. Run the INSERT commands above to create classes
2. Classes are created: Form 1, Form 2, Form 3

ASSIGNING USERS:
----------------
OPTION A - Assign ONE user at a time:
  1. Find user_id from unassigned users query
  2. Run UPDATE command with their user_id
  3. Match their form level to class name

OPTION B - Bulk assign ALL users:
  1. Uncomment the bulk UPDATE commands
  2. Run them to assign all Form 1 → Form 1 class, etc.
  3. Verify with the count query

EXAMPLE WORKFLOW:
-----------------
1. New user signs up as Form 2 student
2. You verify payment via phone
3. You copy their user_id
4. Run: UPDATE profiles 
        SET has_paid = true, class_id = (SELECT id FROM classes WHERE name = ''Form 2'')
        WHERE user_id = ''user-id-here'';
5. User can now access app with Form 2 content!

========================================
' as summary;