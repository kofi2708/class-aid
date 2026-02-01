-- Step 1: Add admin approval and class assignment fields
-- Run this in your Supabase SQL Editor

-- Add admin_approved column to track if admin has approved the user
ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_approved boolean DEFAULT false;

-- Add assigned_by column to track which admin assigned the user to a class
ALTER TABLE users ADD COLUMN IF NOT EXISTS assigned_by uuid REFERENCES auth.users(id);

-- Add assigned_at timestamp
ALTER TABLE users ADD COLUMN IF NOT EXISTS assigned_at timestamp with time zone;

-- Add comments for documentation
COMMENT ON COLUMN users.admin_approved IS 'Whether admin has approved this user to access the app';
COMMENT ON COLUMN users.assigned_by IS 'Admin user who assigned this user to a class';
COMMENT ON COLUMN users.assigned_at IS 'When the user was assigned to a class by admin';