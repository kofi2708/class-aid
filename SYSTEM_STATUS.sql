-- COMPLETE SETUP SUMMARY
-- Run this to see your complete system status

-- 1. Check users table
SELECT 
    '=== USERS TABLE ===' as section,
    COUNT(*) as total_users,
    COUNT(CASE WHEN has_paid = true THEN 1 END) as paid_users,
    COUNT(CASE WHEN has_paid = false THEN 1 END) as unpaid_users
FROM public.users;

SELECT 
    'User Details:' as info,
    id,
    email,
    full_name,
    form,
    school,
    course,
    has_paid,
    created_at
FROM public.users 
ORDER BY created_at DESC;

-- 2. Check profiles table
SELECT 
    '=== PROFILES TABLE ===' as section,
    COUNT(*) as total_profiles,
    COUNT(CASE WHEN class_id IS NOT NULL THEN 1 END) as assigned_to_class,
    COUNT(CASE WHEN class_id IS NULL THEN 1 END) as not_assigned
FROM public.profiles;

SELECT 
    'Profile Details:' as info,
    user_id,
    email,
    full_name,
    form,
    school,
    course,
    has_paid,
    class_id,
    role,
    created_at
FROM public.profiles 
ORDER BY created_at DESC;

-- 3. Check classes
SELECT 
    '=== CLASSES TABLE ===' as section,
    id,
    name,
    description,
    is_active
FROM public.classes
ORDER BY name;

-- 4. Check trigger status
SELECT 
    '=== TRIGGER STATUS ===' as section,
    trigger_name,
    event_object_table,
    action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';

SELECT '
📋 ADMIN WORKFLOW FOR NEW USERS:
================================

When a new user signs up:

1. ✅ User data automatically appears in USERS table
2. ✅ User data automatically appears in PROFILES table
3. ❌ User CANNOT access app yet (no class assigned)

Admin Steps:
1. Check the profiles table for new users
2. Verify payment via phone/MoMo
3. Get the class ID for their form level:
   
   SELECT id, name FROM classes WHERE name = ''Form 1''; -- or Form 2, Form 3

4. Assign user to class:
   
   UPDATE profiles 
   SET has_paid = true, class_id = ''CLASS-ID-HERE''
   WHERE user_id = ''USER-ID-HERE'';

5. User can now sign in and access the app!

✅ Setup complete! System is ready for production use.
' as admin_guide;