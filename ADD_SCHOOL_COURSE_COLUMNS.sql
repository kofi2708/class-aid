-- SIMPLE UPDATE: Add School and Course fields to existing tables
-- Run this in your Supabase SQL Editor to add the new columns

-- Add school and course columns to users table (if they don't exist)
ALTER TABLE users ADD COLUMN IF NOT EXISTS school text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS course text;

-- Add school and course columns to profiles table (if they don't exist)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS school text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS course text;

-- Update the handle_new_user function to include the new fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, form, contact_number, school, course, has_paid)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    COALESCE((new.raw_user_meta_data->>'form')::integer, 1),
    COALESCE(new.raw_user_meta_data->>'contact_number', ''),
    COALESCE(new.raw_user_meta_data->>'school', ''),
    COALESCE(new.raw_user_meta_data->>'course', ''),
    false -- Default has_paid to false, admin will update manually
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add comments for documentation
COMMENT ON COLUMN users.school IS 'Name of the school the user attends';
COMMENT ON COLUMN users.course IS 'Course/program the user is studying';
COMMENT ON COLUMN profiles.school IS 'Name of the school the user attends';
COMMENT ON COLUMN profiles.course IS 'Course/program the user is studying';

-- Success message
SELECT 'School and course columns added successfully! You can now test signup.' as status;