-- Step 1: Add the new columns to users table
-- Run this in your Supabase SQL Editor

-- Add form column (1, 2, or 3)
ALTER TABLE users ADD COLUMN IF NOT EXISTS form integer CHECK (form IN (1, 2, 3));

-- Add contact_number column
ALTER TABLE users ADD COLUMN IF NOT EXISTS contact_number text;

-- Add comments for documentation
COMMENT ON COLUMN users.form IS 'Student form level: 1, 2, or 3';
COMMENT ON COLUMN users.contact_number IS 'User contact/phone number';