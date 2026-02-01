/*
  # Enhance Teachers Table for Reachout Functionality

  1. Table Updates
    - Add `group_assigned` field to teachers table
    - Ensure all required fields exist
    - Update sample data with group assignments

  2. Security
    - Maintain existing RLS policies
    - Ensure public read access for students

  3. Sample Data
    - Update existing teachers with group assignments
    - Add realistic group names for different subjects
*/

-- Add group_assigned column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'teachers' AND column_name = 'group_assigned'
  ) THEN
    ALTER TABLE teachers ADD COLUMN group_assigned text;
  END IF;
END $$;

-- Update existing teachers with group assignments
UPDATE teachers SET group_assigned = 'SHS 3 Mathematics Group' WHERE subject = 'Mathematics' AND group_assigned IS NULL;
UPDATE teachers SET group_assigned = 'Physics Advanced Class' WHERE subject = 'Physics' AND group_assigned IS NULL;
UPDATE teachers SET group_assigned = 'Chemistry Lab Group' WHERE subject = 'Chemistry' AND group_assigned IS NULL;
UPDATE teachers SET group_assigned = 'Biology Research Team' WHERE subject = 'Biology' AND group_assigned IS NULL;
UPDATE teachers SET group_assigned = 'Integrated Science Class' WHERE subject = 'Integrated Science' AND group_assigned IS NULL;

-- Insert additional sample teachers if they don't exist
INSERT INTO teachers (name, subject, whatsapp_number, avatar_url, is_online, description, group_assigned) VALUES
('Mr. Kwame Asante', 'Core Mathematics', '+233506789012', '👨‍🏫', true, 'Core Mathematics teacher specializing in practical applications', 'SHS 2 Core Math Group'),
('Mrs. Abena Osei', 'Elective Physics', '+233507890123', '👩‍🔬', false, 'Advanced Physics teacher with industry experience', 'Physics Elective Class'),
('Dr. Kofi Mensah', 'Elective Chemistry', '+233508901234', '👨‍🔬', true, 'Chemistry PhD with focus on industrial applications', 'Advanced Chemistry Lab')
ON CONFLICT DO NOTHING;

-- Create index for better performance on group_assigned field
CREATE INDEX IF NOT EXISTS idx_teachers_group_assigned ON teachers(group_assigned);
CREATE INDEX IF NOT EXISTS idx_teachers_subject ON teachers(subject);
CREATE INDEX IF NOT EXISTS idx_teachers_is_online ON teachers(is_online);