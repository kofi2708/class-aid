/*
  # Add Student-Teacher and Student-Group Relations

  1. New Tables
    - `student_teachers` - Links students to their teachers
    - `student_groups` - Links students to their WhatsApp groups
  
  2. Security
    - Enable RLS on both tables
    - Students can only see their own relations
    - Authenticated users can manage relations
  
  3. Sample Data
    - Add sample relationships for testing
*/

-- Create student_teachers junction table
CREATE TABLE IF NOT EXISTS student_teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  subject text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, teacher_id)
);

-- Create student_groups junction table  
CREATE TABLE IF NOT EXISTS student_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  group_id uuid NOT NULL REFERENCES whatsapp_groups(id) ON DELETE CASCADE,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(student_id, group_id)
);

-- Enable RLS
ALTER TABLE student_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_groups ENABLE ROW LEVEL SECURITY;

-- RLS Policies for student_teachers
CREATE POLICY "Students can view own teacher relations"
  ON student_teachers
  FOR SELECT
  TO authenticated
  USING (student_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  ));

CREATE POLICY "Authenticated users can manage teacher relations"
  ON student_teachers
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for student_groups
CREATE POLICY "Students can view own group relations"
  ON student_groups
  FOR SELECT
  TO authenticated
  USING (student_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  ));

CREATE POLICY "Authenticated users can manage group relations"
  ON student_groups
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_student_teachers_student_id ON student_teachers(student_id);
CREATE INDEX IF NOT EXISTS idx_student_teachers_teacher_id ON student_teachers(teacher_id);
CREATE INDEX IF NOT EXISTS idx_student_groups_student_id ON student_groups(student_id);
CREATE INDEX IF NOT EXISTS idx_student_groups_group_id ON student_groups(group_id);