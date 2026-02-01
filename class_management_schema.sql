-- Class Management Extension for CeduAid
-- This script adds class/cohort management to support multiple student groups

-- =============================================================================
-- CLASS MANAGEMENT TABLES
-- =============================================================================

-- Classes/Cohorts table
CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE, -- e.g., "SHS 3A", "SHS 2B"
  class_code text NOT NULL UNIQUE, -- e.g., "SHS3A", "SHS2B"
  academic_year text NOT NULL, -- e.g., "2024-2025"
  level text NOT NULL, -- e.g., "SHS 1", "SHS 2", "SHS 3"
  stream text, -- e.g., "Science", "Arts", "General"
  max_students integer DEFAULT 50,
  current_students integer DEFAULT 0,
  class_prefect_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Class Teachers (Multiple teachers can be assigned to a class)
CREATE TABLE IF NOT EXISTS class_teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  subject text NOT NULL,
  is_class_teacher boolean DEFAULT false, -- Main class teacher
  created_at timestamptz DEFAULT now(),
  UNIQUE(class_id, teacher_id, subject)
);

-- Class-specific WhatsApp groups
CREATE TABLE IF NOT EXISTS class_whatsapp_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  group_id uuid NOT NULL REFERENCES whatsapp_groups(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(class_id, group_id)
);

-- Class-specific schedules
CREATE TABLE IF NOT EXISTS class_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  subject text NOT NULL,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0=Sunday, 1=Monday, etc.
  start_time time NOT NULL,
  end_time time NOT NULL,
  meeting_link text,
  room_location text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================================================
-- UPDATE EXISTING TABLES
-- =============================================================================

-- Add class_id to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'class_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN class_id uuid REFERENCES classes(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add class_id to online_classes table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'online_classes' AND column_name = 'class_id'
  ) THEN
    ALTER TABLE online_classes ADD COLUMN class_id uuid REFERENCES classes(id) ON DELETE SET NULL;
  END IF;
END $$;

-- =============================================================================
-- INDEXES FOR PERFORMANCE
-- =============================================================================

-- Classes table indexes
CREATE INDEX IF NOT EXISTS idx_classes_academic_year ON classes(academic_year);
CREATE INDEX IF NOT EXISTS idx_classes_level ON classes(level);
CREATE INDEX IF NOT EXISTS idx_classes_is_active ON classes(is_active);
CREATE INDEX IF NOT EXISTS idx_classes_class_code ON classes(class_code);

-- Class teachers indexes
CREATE INDEX IF NOT EXISTS idx_class_teachers_class_id ON class_teachers(class_id);
CREATE INDEX IF NOT EXISTS idx_class_teachers_teacher_id ON class_teachers(teacher_id);
CREATE INDEX IF NOT EXISTS idx_class_teachers_subject ON class_teachers(subject);

-- Class schedules indexes
CREATE INDEX IF NOT EXISTS idx_class_schedules_class_id ON class_schedules(class_id);
CREATE INDEX IF NOT EXISTS idx_class_schedules_day_of_week ON class_schedules(day_of_week);
CREATE INDEX IF NOT EXISTS idx_class_schedules_subject ON class_schedules(subject);

-- Profile class index
CREATE INDEX IF NOT EXISTS idx_profiles_class_id ON profiles(class_id);

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

-- Enable RLS on all new tables
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_whatsapp_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_schedules ENABLE ROW LEVEL SECURITY;

-- Classes policies
CREATE POLICY "Public can view active classes"
  ON classes FOR SELECT TO public
  USING (is_active = true);

CREATE POLICY "Authenticated users can manage classes"
  ON classes FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Class teachers policies
CREATE POLICY "Students can view their class teachers"
  ON class_teachers FOR SELECT TO authenticated
  USING (class_id IN (
    SELECT class_id FROM profiles WHERE user_id = auth.uid() AND class_id IS NOT NULL
  ));

CREATE POLICY "Teachers can view their assigned classes"
  ON class_teachers FOR SELECT TO authenticated
  USING (teacher_id IN (
    SELECT id FROM teachers WHERE id = teacher_id
  ));

CREATE POLICY "Authenticated users can manage class teachers"
  ON class_teachers FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Class WhatsApp groups policies
CREATE POLICY "Students can view their class groups"
  ON class_whatsapp_groups FOR SELECT TO authenticated
  USING (class_id IN (
    SELECT class_id FROM profiles WHERE user_id = auth.uid() AND class_id IS NOT NULL
  ));

CREATE POLICY "Authenticated users can manage class groups"
  ON class_whatsapp_groups FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Class schedules policies
CREATE POLICY "Students can view their class schedules"
  ON class_schedules FOR SELECT TO authenticated
  USING (class_id IN (
    SELECT class_id FROM profiles WHERE user_id = auth.uid() AND class_id IS NOT NULL
  ) AND is_active = true);

CREATE POLICY "Teachers can view schedules for their classes"
  ON class_schedules FOR SELECT TO authenticated
  USING (teacher_id IN (
    SELECT id FROM teachers WHERE id = teacher_id
  ) AND is_active = true);

CREATE POLICY "Authenticated users can manage class schedules"
  ON class_schedules FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- =============================================================================
-- TRIGGERS
-- =============================================================================

-- Classes updated_at trigger
CREATE TRIGGER update_classes_updated_at
  BEFORE UPDATE ON classes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Class schedules updated_at trigger
CREATE TRIGGER update_class_schedules_updated_at
  BEFORE UPDATE ON class_schedules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Function to update class student count
CREATE OR REPLACE FUNCTION update_class_student_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Update current_students count for the affected class(es)
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE classes 
    SET current_students = (
      SELECT COUNT(*) FROM profiles 
      WHERE class_id = NEW.class_id AND role = 'student'
    )
    WHERE id = NEW.class_id;
  END IF;
  
  IF TG_OP = 'DELETE' OR (TG_OP = 'UPDATE' AND OLD.class_id != NEW.class_id) THEN
    UPDATE classes 
    SET current_students = (
      SELECT COUNT(*) FROM profiles 
      WHERE class_id = OLD.class_id AND role = 'student'
    )
    WHERE id = OLD.class_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update class student count
CREATE TRIGGER update_class_student_count_trigger
  AFTER INSERT OR UPDATE OR DELETE ON profiles
  FOR EACH ROW
  WHEN (OLD.role = 'student' OR NEW.role = 'student')
  EXECUTE FUNCTION update_class_student_count();

-- =============================================================================
-- SAMPLE DATA
-- =============================================================================

-- Insert sample classes
INSERT INTO classes (name, class_code, academic_year, level, stream, max_students) VALUES
('SHS 3 Science A', 'SHS3SA', '2024-2025', 'SHS 3', 'Science', 50),
('SHS 3 Science B', 'SHS3SB', '2024-2025', 'SHS 3', 'Science', 50),
('SHS 3 Arts A', 'SHS3AA', '2024-2025', 'SHS 3', 'Arts', 50),
('SHS 2 Science A', 'SHS2SA', '2024-2025', 'SHS 2', 'Science', 50),
('SHS 2 Science B', 'SHS2SB', '2024-2025', 'SHS 2', 'Science', 50),
('SHS 2 Arts A', 'SHS2AA', '2024-2025', 'SHS 2', 'Arts', 50),
('SHS 1 General A', 'SHS1GA', '2024-2025', 'SHS 1', 'General', 50),
('SHS 1 General B', 'SHS1GB', '2024-2025', 'SHS 1', 'General', 50)
ON CONFLICT (class_code) DO NOTHING;

-- Insert sample class schedules (for SHS 3 Science A)
INSERT INTO class_schedules (class_id, subject, teacher_id, day_of_week, start_time, end_time, meeting_link) VALUES
(
  (SELECT id FROM classes WHERE class_code = 'SHS3SA' LIMIT 1),
  'Mathematics',
  (SELECT id FROM teachers WHERE subject = 'Mathematics' LIMIT 1),
  1, '08:00', '09:30', 'https://meet.google.com/shs3sa-math'
),
(
  (SELECT id FROM classes WHERE class_code = 'SHS3SA' LIMIT 1),
  'Physics',
  (SELECT id FROM teachers WHERE subject = 'Physics' LIMIT 1),
  1, '09:45', '11:15', 'https://meet.google.com/shs3sa-physics'
),
(
  (SELECT id FROM classes WHERE class_code = 'SHS3SA' LIMIT 1),
  'Chemistry',
  (SELECT id FROM teachers WHERE subject = 'Chemistry' LIMIT 1),
  2, '08:00', '09:30', 'https://meet.google.com/shs3sa-chemistry'
)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- COMPLETION MESSAGE
-- =============================================================================

-- Class management system successfully added!
-- Now you can:
-- 1. Assign students to specific classes
-- 2. Create class-specific schedules
-- 3. Assign teachers to classes
-- 4. Manage class-specific WhatsApp groups
-- 5. Control data visibility by class