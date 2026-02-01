-- COMPREHENSIVE DATABASE SETUP FOR CEDUAID
-- Run this in your Supabase SQL Editor to set up all tables and functions

-- First, ensure users table has the required columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS form integer CHECK (form IN (1, 2, 3));
ALTER TABLE users ADD COLUMN IF NOT EXISTS contact_number text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS school text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS course text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS has_paid boolean DEFAULT false;

-- Create classes table FIRST (before profiles to avoid foreign key issues)
CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  capacity integer DEFAULT 50,
  current_students integer DEFAULT 0,
  is_full boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create profiles table AFTER classes table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  form integer CHECK (form IN (1, 2, 3)),
  contact_number text,
  school text,
  course text,
  has_paid boolean DEFAULT false,
  class_id uuid, -- Will reference classes(id) but make it flexible
  avatar_url text,
  role text DEFAULT 'student',
  is_online boolean DEFAULT false,
  last_seen timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add foreign key constraint after both tables exist (if not already present)
DO $$ 
BEGIN 
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'profiles_class_id_fkey' 
    AND table_name = 'profiles'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_class_id_fkey 
    FOREIGN KEY (class_id) REFERENCES classes(id);
  END IF;
END $$;

-- Create class_schedules table if it doesn't exist
CREATE TABLE IF NOT EXISTS class_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES profiles(id), -- Allow NULL for now, can be updated later
  subject text NOT NULL,
  day_of_week text NOT NULL CHECK (day_of_week IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_recurring boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- If the table already exists, make teacher_id nullable
ALTER TABLE class_schedules ALTER COLUMN teacher_id DROP NOT NULL;

-- Create class_whatsapp_groups table if it doesn't exist
CREATE TABLE IF NOT EXISTS class_whatsapp_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid REFERENCES classes(id) ON DELETE CASCADE,
  group_name text NOT NULL,
  group_link text NOT NULL,
  group_type text DEFAULT 'general' CHECK (group_type IN ('general', 'subject_specific', 'announcements')),
  subject text,
  created_at timestamptz DEFAULT now()
);

-- Create online_classes table if it doesn't exist (for fallback)
CREATE TABLE IF NOT EXISTS online_classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  teacher text NOT NULL,
  time text NOT NULL,
  duration text NOT NULL,
  meeting_link text NOT NULL,
  description text,
  color text DEFAULT '#007AFF',
  background_color text DEFAULT '#E3F2FD',
  day text NOT NULL,
  is_live boolean DEFAULT false,
  students_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Insert sample classes if they don't exist
INSERT INTO classes (name, description, capacity) 
SELECT 'Form 1', 'Form 1 students', 50
WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name = 'Form 1');

INSERT INTO classes (name, description, capacity) 
SELECT 'Form 2', 'Form 2 students', 50
WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name = 'Form 2');

INSERT INTO classes (name, description, capacity) 
SELECT 'Form 3', 'Form 3 students', 50
WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name = 'Form 3');

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_whatsapp_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE online_classes ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Create policies for classes (read-only for students)
DROP POLICY IF EXISTS "Students can view classes" ON classes;
CREATE POLICY "Students can view classes" ON classes FOR SELECT USING (is_active = true);

-- Create policies for class_schedules (students can only see their class schedules)
DROP POLICY IF EXISTS "Students can view their class schedules" ON class_schedules;
CREATE POLICY "Students can view their class schedules" ON class_schedules FOR SELECT USING (
  class_id = (SELECT class_id FROM profiles WHERE id = auth.uid())
);

-- Create policies for class_whatsapp_groups (students can only see their class groups)
DROP POLICY IF EXISTS "Students can view their class groups" ON class_whatsapp_groups;
CREATE POLICY "Students can view their class groups" ON class_whatsapp_groups FOR SELECT USING (
  class_id = (SELECT class_id FROM profiles WHERE id = auth.uid())
);

-- Create policies for online_classes (fallback - all authenticated users can view)
DROP POLICY IF EXISTS "Authenticated users can view online classes" ON online_classes;
CREATE POLICY "Authenticated users can view online classes" ON online_classes FOR SELECT TO authenticated USING (true);

-- Create or replace the handle_new_user function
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

-- Ensure the trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Insert some sample data for testing
-- Sample class schedules for Form 1
INSERT INTO class_schedules (class_id, subject, day_of_week, start_time, end_time)
SELECT c.id, 'Mathematics', 'monday', '08:00', '09:00'
FROM classes c 
WHERE c.name = 'Form 1' 
AND NOT EXISTS (
  SELECT 1 FROM class_schedules cs 
  WHERE cs.class_id = c.id AND cs.subject = 'Mathematics' AND cs.day_of_week = 'monday'
);

INSERT INTO class_schedules (class_id, subject, day_of_week, start_time, end_time)
SELECT c.id, 'English', 'tuesday', '09:00', '10:00'
FROM classes c 
WHERE c.name = 'Form 1'
AND NOT EXISTS (
  SELECT 1 FROM class_schedules cs 
  WHERE cs.class_id = c.id AND cs.subject = 'English' AND cs.day_of_week = 'tuesday'
);

-- Sample class schedules for Form 2
INSERT INTO class_schedules (class_id, subject, day_of_week, start_time, end_time)
SELECT c.id, 'Physics', 'wednesday', '10:00', '11:00'
FROM classes c 
WHERE c.name = 'Form 2'
AND NOT EXISTS (
  SELECT 1 FROM class_schedules cs 
  WHERE cs.class_id = c.id AND cs.subject = 'Physics' AND cs.day_of_week = 'wednesday'
);

-- Sample WhatsApp groups
INSERT INTO class_whatsapp_groups (class_id, group_name, group_link, group_type)
SELECT c.id, 'Form 1 General Group', 'https://chat.whatsapp.com/form1general', 'general'
FROM classes c 
WHERE c.name = 'Form 1'
AND NOT EXISTS (
  SELECT 1 FROM class_whatsapp_groups cg 
  WHERE cg.class_id = c.id AND cg.group_name = 'Form 1 General Group'
);

INSERT INTO class_whatsapp_groups (class_id, group_name, group_link, group_type)
SELECT c.id, 'Form 2 General Group', 'https://chat.whatsapp.com/form2general', 'general'
FROM classes c 
WHERE c.name = 'Form 2'
AND NOT EXISTS (
  SELECT 1 FROM class_whatsapp_groups cg 
  WHERE cg.class_id = c.id AND cg.group_name = 'Form 2 General Group'
);

-- Add comments for documentation
COMMENT ON COLUMN users.form IS 'Student form level: 1, 2, or 3';
COMMENT ON COLUMN users.contact_number IS 'User contact/phone number';
COMMENT ON COLUMN users.school IS 'Name of the school the user attends';
COMMENT ON COLUMN users.course IS 'Course/program the user is studying';

COMMENT ON COLUMN profiles.form IS 'Student form level: 1, 2, or 3';
COMMENT ON COLUMN profiles.contact_number IS 'User contact/phone number';
COMMENT ON COLUMN profiles.school IS 'Name of the school the user attends';
COMMENT ON COLUMN profiles.course IS 'Course/program the user is studying';

-- Success message
SELECT 'Database setup completed successfully! You can now test user signup with school and course fields.' as status;