-- Optional: Check current users table structure and data
-- Run this to see the current state of your users table

-- Check table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;

-- Check current user data (to see if new columns exist)
SELECT id, email, full_name, form, contact_number, created_at 
FROM users 
ORDER BY created_at DESC 
LIMIT 5;