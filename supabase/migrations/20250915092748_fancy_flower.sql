/*
  # Create teachers and WhatsApp groups tables

  1. New Tables
    - `teachers`
      - `id` (uuid, primary key)
      - `name` (text)
      - `subject` (text)
      - `whatsapp_number` (text)
      - `avatar_url` (text)
      - `is_online` (boolean)
      - `description` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `whatsapp_groups`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `invite_link` (text)
      - `member_count` (integer)
      - `category` (text)
      - `icon_emoji` (text)
      - `is_active` (boolean)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for public read access
    - Add policies for authenticated users to manage data

  3. Sample Data
    - Insert sample teachers and groups
*/

-- Create teachers table
CREATE TABLE IF NOT EXISTS teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject text NOT NULL,
  whatsapp_number text NOT NULL,
  avatar_url text DEFAULT '👩‍🏫',
  is_online boolean DEFAULT false,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create whatsapp_groups table
CREATE TABLE IF NOT EXISTS whatsapp_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  invite_link text NOT NULL,
  member_count integer DEFAULT 0,
  category text NOT NULL CHECK (category IN ('academic', 'general', 'announcements')),
  icon_emoji text DEFAULT '📚',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_groups ENABLE ROW LEVEL SECURITY;

-- Create policies for teachers
CREATE POLICY "Public can view teachers"
  ON teachers
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can manage teachers"
  ON teachers
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policies for whatsapp_groups
CREATE POLICY "Public can view active groups"
  ON whatsapp_groups
  FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Authenticated users can manage groups"
  ON whatsapp_groups
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_teachers_updated_at'
  ) THEN
    CREATE TRIGGER update_teachers_updated_at
      BEFORE UPDATE ON teachers
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_whatsapp_groups_updated_at'
  ) THEN
    CREATE TRIGGER update_whatsapp_groups_updated_at
      BEFORE UPDATE ON whatsapp_groups
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Insert sample teachers
INSERT INTO teachers (name, subject, whatsapp_number, avatar_url, is_online, description) VALUES
('Mrs. Sarah Johnson', 'Mathematics', '+233501234567', '👩‍🏫', true, 'Core & Elective Mathematics teacher with 8+ years experience'),
('Mr. David Mensah', 'Physics', '+233502345678', '👨‍🏫', false, 'Elective Physics specialist focusing on practical applications'),
('Dr. Grace Asante', 'Chemistry', '+233503456789', '👩‍🔬', true, 'Chemistry teacher with PhD in Organic Chemistry'),
('Mr. Emmanuel Osei', 'Biology', '+233504567890', '👨‍🔬', true, 'Elective Biology teacher specializing in genetics and ecology'),
('Mrs. Akosua Frimpong', 'Integrated Science', '+233505678901', '👩‍🏫', false, 'Integrated Science coordinator with focus on practical experiments')
ON CONFLICT DO NOTHING;

-- Insert sample WhatsApp groups
INSERT INTO whatsapp_groups (name, description, invite_link, member_count, category, icon_emoji) VALUES
('SHS 3 Mathematics Study Group', 'Collaborative learning space for advanced mathematics topics', 'https://chat.whatsapp.com/mathematics-study-group', 45, 'academic', '📐'),
('Science Students Hub', 'General discussion for all science subjects and experiments', 'https://chat.whatsapp.com/science-students-hub', 78, 'academic', '🔬'),
('School Announcements', 'Official announcements and important updates from school administration', 'https://chat.whatsapp.com/school-announcements', 156, 'announcements', '📢'),
('Study Buddy Network', 'Connect with study partners and form study groups', 'https://chat.whatsapp.com/study-buddy-network', 92, 'general', '👥'),
('WASSCE Preparation 2024', 'Focused group for WASSCE exam preparation and tips', 'https://chat.whatsapp.com/wassce-prep-2024', 134, 'academic', '📚'),
('Parent-Teacher Communication', 'Direct communication channel between parents and teachers', 'https://chat.whatsapp.com/parent-teacher-comm', 67, 'general', '👨‍👩‍👧‍👦')
ON CONFLICT DO NOTHING;