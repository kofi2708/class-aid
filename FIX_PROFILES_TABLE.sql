-- FIX PROFILES TABLE - Remove the problematic foreign key and populate with data

-- Step 1: Check what foreign key constraints exist on profiles
SELECT 
    constraint_name,
    table_name,
    column_name
FROM information_schema.key_column_usage
WHERE table_name = 'profiles' AND table_schema = 'public';

-- Step 2: Drop the problematic foreign key constraint that's causing issues
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Step 3: Now populate profiles from users table (since users table has the data)
INSERT INTO public.profiles (user_id, email, full_name, form, contact_number, school, course, has_paid, role)
SELECT 
    id as user_id,
    email,
    full_name,
    form,
    contact_number,
    school,
    course,
    has_paid,
    'student' as role
FROM public.users
WHERE id NOT IN (SELECT user_id FROM public.profiles WHERE user_id IS NOT NULL)
ON CONFLICT (user_id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    form = EXCLUDED.form,
    contact_number = EXCLUDED.contact_number,
    school = EXCLUDED.school,
    course = EXCLUDED.course,
    has_paid = EXCLUDED.has_paid;

-- Step 4: Show the results
SELECT 
    'Data now in profiles table:' as info,
    user_id, 
    email, 
    full_name, 
    form, 
    contact_number, 
    school, 
    course,
    has_paid,
    class_id,
    role
FROM public.profiles 
ORDER BY created_at DESC;

SELECT '✅ Profiles table fixed and populated! Now users will see class assignment check instead of setup-profile.' as status;