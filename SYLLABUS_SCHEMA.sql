-- =====================================================
-- SYLLABUS DATABASE SCHEMA
-- Run these queries in your Supabase SQL Editor
-- =====================================================

-- 1. Create syllabus_years table
CREATE TABLE IF NOT EXISTS syllabus_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_slug text NOT NULL,
  name text NOT NULL,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Create syllabus_terms table
CREATE TABLE IF NOT EXISTS syllabus_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year_id uuid REFERENCES syllabus_years(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. Create syllabus_topics table
CREATE TABLE IF NOT EXISTS syllabus_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  term_id uuid REFERENCES syllabus_terms(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  duration text NOT NULL DEFAULT '2 weeks',
  objectives text[] DEFAULT '{}',
  is_completed boolean DEFAULT false,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_syllabus_years_subject ON syllabus_years(subject_slug);
CREATE INDEX IF NOT EXISTS idx_syllabus_terms_year ON syllabus_terms(year_id);
CREATE INDEX IF NOT EXISTS idx_syllabus_topics_term ON syllabus_topics(term_id);

-- 5. Enable Row Level Security (RLS)
ALTER TABLE syllabus_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE syllabus_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE syllabus_topics ENABLE ROW LEVEL SECURITY;

-- 6. Create RLS policies for syllabus_years
-- Everyone can read
CREATE POLICY "Anyone can view syllabus years" ON syllabus_years
  FOR SELECT USING (true);

-- Only admins can insert/update/delete
CREATE POLICY "Admins can insert syllabus years" ON syllabus_years
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update syllabus years" ON syllabus_years
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete syllabus years" ON syllabus_years
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- 7. Create RLS policies for syllabus_terms
CREATE POLICY "Anyone can view syllabus terms" ON syllabus_terms
  FOR SELECT USING (true);

CREATE POLICY "Admins can insert syllabus terms" ON syllabus_terms
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update syllabus terms" ON syllabus_terms
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete syllabus terms" ON syllabus_terms
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- 8. Create RLS policies for syllabus_topics
CREATE POLICY "Anyone can view syllabus topics" ON syllabus_topics
  FOR SELECT USING (true);

CREATE POLICY "Admins can insert syllabus topics" ON syllabus_topics
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update syllabus topics" ON syllabus_topics
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete syllabus topics" ON syllabus_topics
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- 9. Create updated_at trigger function (if not exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 10. Create triggers for updated_at
DROP TRIGGER IF EXISTS update_syllabus_years_updated_at ON syllabus_years;
CREATE TRIGGER update_syllabus_years_updated_at
  BEFORE UPDATE ON syllabus_years
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_syllabus_terms_updated_at ON syllabus_terms;
CREATE TRIGGER update_syllabus_terms_updated_at
  BEFORE UPDATE ON syllabus_terms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_syllabus_topics_updated_at ON syllabus_topics;
CREATE TRIGGER update_syllabus_topics_updated_at
  BEFORE UPDATE ON syllabus_topics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SAMPLE DATA (Optional - uncomment to insert)
-- =====================================================

/*
-- Sample data for Core Mathematics
INSERT INTO syllabus_years (subject_slug, name, display_order) VALUES
('core-mathematics', 'Year 1 (SHS 1)', 1),
('core-mathematics', 'Year 2 (SHS 2)', 2),
('core-mathematics', 'Year 3 (SHS 3)', 3);

-- Get the year IDs and insert terms
-- You would need to replace the UUIDs with actual values after inserting years
*/

-- =====================================================
-- VERIFICATION QUERIES
-- Run these to verify the tables were created correctly
-- =====================================================

-- Check tables exist
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name LIKE 'syllabus%';

-- Check columns
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'syllabus_years';
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'syllabus_terms';
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'syllabus_topics';
