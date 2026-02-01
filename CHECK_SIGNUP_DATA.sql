-- DEBUG: Check what's happening with signup data
-- Run these queries after attempting a signup

-- 1. Check if any new users were created in auth.users (Supabase's built-in table)
SELECT id, email, created_at, raw_user_meta_data 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 5;

-- 2. Check if any profiles were created
SELECT * FROM public.profiles 
ORDER BY created_at DESC 
LIMIT 5;

-- 3. Check if the trigger exists and is active
SELECT 
    trigger_name, 
    event_manipulation, 
    event_object_table, 
    trigger_schema,
    action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';

-- 4. Check if the function exists
SELECT 
    routine_name, 
    routine_type,
    routine_schema
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user';

-- 5. Test the function manually with sample data (this will help us see if the function works)
-- First, let's see what a real user's meta_data looks like
SELECT 
    id, 
    email, 
    raw_user_meta_data,
    raw_user_meta_data->>'full_name' as extracted_name,
    raw_user_meta_data->>'form' as extracted_form,
    raw_user_meta_data->>'contact_number' as extracted_contact,
    raw_user_meta_data->>'school' as extracted_school,
    raw_user_meta_data->>'course' as extracted_course
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 3;