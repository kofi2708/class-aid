-- Step 3: Verify the trigger exists and is working
-- Run this in your Supabase SQL Editor to check

-- Check if the trigger exists
SELECT 
    trigger_name, 
    event_manipulation, 
    event_object_table, 
    action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';

-- Check the current function definition
SELECT routine_definition 
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user';