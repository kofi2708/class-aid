-- ========================================
-- ADMIN WORKFLOW GUIDE FOR CEDUAID
-- ========================================
-- Use these queries in your Supabase SQL Editor to manage users

-- ========================================
-- STEP 1: VIEW NEW SIGNUPS (Pending Users)
-- ========================================
-- See all users who signed up but haven't been assigned to a class yet

SELECT 
    '📋 NEW SIGNUPS (Need Class Assignment)' as status,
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

-- ========================================
-- STEP 2: VIEW AVAILABLE CLASSES
-- ========================================
-- See what classes exist (Form 1, Form 2, Form 3)

SELECT 
    '🏫 AVAILABLE CLASSES' as status,
    id as class_id,
    name as class_name,
    description,
    capacity,
    current_students,
    is_full,
    is_active
FROM public.classes
ORDER BY name;

-- ========================================
-- STEP 3: VERIFY PAYMENT (Manual Step)
-- ========================================
-- Check your MoMo/payment records to confirm payment
-- Then update the user's payment status:

-- TEMPLATE: Update payment status
-- UPDATE public.profiles 
-- SET has_paid = true
-- WHERE user_id = 'USER-ID-HERE';

-- ========================================
-- STEP 4: ASSIGN USER TO CLASS
-- ========================================
-- After verifying payment, assign the user to appropriate class

-- TEMPLATE: Assign to Form 1
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 1')
-- WHERE user_id = 'USER-ID-HERE';

-- TEMPLATE: Assign to Form 2
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 2')
-- WHERE user_id = 'USER-ID-HERE';

-- TEMPLATE: Assign to Form 3
-- UPDATE public.profiles 
-- SET 
--     has_paid = true,
--     class_id = (SELECT id FROM classes WHERE name = 'Form 3')
-- WHERE user_id = 'USER-ID-HERE';

-- ========================================
-- STEP 5: VERIFY ASSIGNMENT
-- ========================================
-- Check that the user was assigned successfully

SELECT 
    '✅ ASSIGNED USERS' as status,
    p.user_id,
    p.email,
    p.full_name,
    p.form,
    p.school,
    p.has_paid,
    c.name as assigned_class,
    p.created_at
FROM public.profiles p
LEFT JOIN public.classes c ON p.class_id = c.id
WHERE p.class_id IS NOT NULL
ORDER BY p.created_at DESC;

-- ========================================
-- QUICK REFERENCE: COMMON ADMIN TASKS
-- ========================================

-- View all users and their status
-- SELECT 
--     user_id,
--     email,
--     full_name,
--     form,
--     school,
--     course,
--     has_paid,
--     CASE 
--         WHEN class_id IS NULL THEN '❌ Not Assigned'
--         ELSE '✅ Assigned'
--     END as status,
--     (SELECT name FROM classes WHERE id = class_id) as class_name
-- FROM public.profiles
-- ORDER BY created_at DESC;

-- Count users by class
-- SELECT 
--     c.name as class_name,
--     COUNT(p.user_id) as total_students
-- FROM public.classes c
-- LEFT JOIN public.profiles p ON c.id = p.class_id
-- GROUP BY c.name
-- ORDER BY c.name;

-- Find users by form level who need assignment
-- SELECT * FROM public.profiles 
-- WHERE form = 1 AND class_id IS NULL;  -- Change to 2 or 3 for other forms

-- Remove user from class (if needed)
-- UPDATE public.profiles 
-- SET class_id = NULL
-- WHERE user_id = 'USER-ID-HERE';

-- Mark payment as unpaid (if needed)
-- UPDATE public.profiles 
-- SET has_paid = false
-- WHERE user_id = 'USER-ID-HERE';

SELECT '
========================================
📚 ADMIN WORKFLOW SUMMARY
========================================

When a new user signs up:

1. 📧 Check NEW SIGNUPS query
   - Copy their user_id
   - Note their form level (1, 2, or 3)
   - Note their contact_number

2. 💰 Verify Payment
   - Call/message the contact_number
   - Confirm MoMo payment received
   
3. 🏫 Assign to Class
   - Run the UPDATE query
   - Match their form level to class
     (Form 1 students → Form 1 class)
   
4. ✅ Verify Assignment
   - Run verification query
   - User can now access app!

5. 🎯 User Experience:
   - User signs up → sees "Class Assignment Pending"
   - You assign them → they can sign in
   - They see only THEIR class content!

========================================
' as workflow_guide;