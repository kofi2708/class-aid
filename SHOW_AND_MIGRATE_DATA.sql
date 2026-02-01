-- SHOW YOUR ACTUAL USER DATA
-- This will show you where your signup data actually is

-- 1. Your signup data is stored here (in auth.users - Supabase's built-in table)
SELECT 
    'AUTH.USERS TABLE (This is where your signup data is!)' as table_info,
    id,
    email,
    created_at,
    raw_user_meta_data->>'full_name' as full_name,
    raw_user_meta_data->>'form' as form,
    raw_user_meta_data->>'contact_number' as contact_number,
    raw_user_meta_data->>'school' as school,
    raw_user_meta_data->>'course' as course
FROM auth.users 
ORDER BY created_at DESC;

-- 2. Check if profiles table has any data (probably empty)
SELECT 
    'PROFILES TABLE (This should have data but probably doesn\'t)' as table_info,
    COUNT(*) as total_profiles
FROM public.profiles;

-- 3. Check if there's a public.users table (might be empty or not exist)
SELECT 
    'PUBLIC.USERS TABLE (This might not exist or be empty)' as table_info,
    COUNT(*) as total_users
FROM public.users;

-- 4. Now let's manually create profiles for existing auth.users
-- This will populate your profiles table with the existing signup data
INSERT INTO public.profiles (user_id, email, full_name, form, contact_number, school, course, has_paid)
SELECT 
    id as user_id,
    email,
    COALESCE(raw_user_meta_data->>'full_name', 'User') as full_name,
    COALESCE((raw_user_meta_data->>'form')::integer, 1) as form,
    COALESCE(raw_user_meta_data->>'contact_number', '') as contact_number,
    COALESCE(raw_user_meta_data->>'school', '') as school,
    COALESCE(raw_user_meta_data->>'course', '') as course,
    false as has_paid
FROM auth.users 
WHERE id NOT IN (SELECT user_id FROM public.profiles WHERE user_id IS NOT NULL);

-- 5. Now check if profiles were created
SELECT 
    'PROFILES TABLE (Should now have data!)' as table_info,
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
ORDER BY created_at DESC;

SELECT 'Migration complete! Your signup data should now be visible in profiles table.' as status;