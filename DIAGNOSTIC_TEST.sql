-- SIMPLE DIAGNOSTIC - Let's see what's actually happening
-- Run this after attempting a signup

-- 1. Check if new users are being created in auth.users
SELECT 
    'Recent signups in auth.users:' as info,
    id, 
    email, 
    created_at,
    raw_user_meta_data
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 3;

-- 2. Check if anything got into public.users
SELECT 
    'Records in public.users:' as info,
    COUNT(*) as total_count
FROM public.users;

-- 3. Check if anything got into public.profiles  
SELECT 
    'Records in public.profiles:' as info,
    COUNT(*) as total_count
FROM public.profiles;

-- 4. Check if trigger exists
SELECT 
    'Trigger status:' as info,
    trigger_name, 
    event_object_table,
    action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';

-- 5. Test the function manually with the most recent user
-- This will tell us if the function works when called directly
DO $$
DECLARE
    test_user auth.users%ROWTYPE;
BEGIN
    -- Get the most recent user
    SELECT * INTO test_user FROM auth.users ORDER BY created_at DESC LIMIT 1;
    
    IF test_user.id IS NOT NULL THEN
        RAISE NOTICE 'Testing function with user: % (%)', test_user.email, test_user.id;
        
        -- Try to insert manually to see what happens
        INSERT INTO public.users (
            id, email, full_name, form, contact_number, school, course, has_paid
        ) VALUES (
            test_user.id,
            test_user.email,
            COALESCE(test_user.raw_user_meta_data->>'full_name', 'Test User'),
            COALESCE((test_user.raw_user_meta_data->>'form')::integer, 1),
            COALESCE(test_user.raw_user_meta_data->>'contact_number', ''),
            COALESCE(test_user.raw_user_meta_data->>'school', ''),
            COALESCE(test_user.raw_user_meta_data->>'course', ''),
            false
        ) ON CONFLICT (id) DO NOTHING;
        
        INSERT INTO public.profiles (
            user_id, email, full_name, form, contact_number, school, course, has_paid
        ) VALUES (
            test_user.id,
            test_user.email,
            COALESCE(test_user.raw_user_meta_data->>'full_name', 'Test User'),
            COALESCE((test_user.raw_user_meta_data->>'form')::integer, 1),
            COALESCE(test_user.raw_user_meta_data->>'contact_number', ''),
            COALESCE(test_user.raw_user_meta_data->>'school', ''),
            COALESCE(test_user.raw_user_meta_data->>'course', ''),
            false
        ) ON CONFLICT (user_id) DO NOTHING;
        
        RAISE NOTICE 'Manual insert completed for user: %', test_user.email;
    ELSE
        RAISE NOTICE 'No users found in auth.users table';
    END IF;
END $$;

-- 6. Check results after manual test
SELECT 
    'After manual test - public.users:' as info,
    id, email, full_name, form, contact_number, school, course
FROM public.users 
ORDER BY created_at DESC 
LIMIT 3;

SELECT 
    'After manual test - public.profiles:' as info,
    user_id, email, full_name, form, contact_number, school, course
FROM public.profiles 
ORDER BY created_at DESC 
LIMIT 3;