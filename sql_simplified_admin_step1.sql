-- Simplified admin approval system
-- Run this in your Supabase SQL Editor

-- Remove the complex admin approval columns we added earlier (if they exist)
ALTER TABLE users DROP COLUMN IF EXISTS admin_approved;
ALTER TABLE users DROP COLUMN IF EXISTS assigned_by;
ALTER TABLE users DROP COLUMN IF EXISTS assigned_at;

-- The system will work like this:
-- 1. Users sign up and their profile is created
-- 2. Admin manually updates the profile's class_id in the profiles table
-- 3. Users can only access the app if they have a class_id assigned

-- Let's make sure we have the right structure
-- Check current profiles table structure
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;