-- =====================================================
-- DIFFICULT CONCEPTS DATABASE SCHEMA V2
-- Concepts linked to Syllabus Topics
-- Run these queries in your Supabase SQL Editor
-- =====================================================

-- Drop old tables if they exist (CAREFUL - this deletes data!)
-- Uncomment these lines only if you want to start fresh
-- DROP TABLE IF EXISTS concept_key_points CASCADE;
-- DROP TABLE IF EXISTS concept_videos CASCADE;
-- DROP TABLE IF EXISTS concept_explanations CASCADE;
-- DROP TABLE IF EXISTS difficult_concepts CASCADE;

-- =====================================================
-- STEP 0: Ensure syllabus tables exist first
-- If you haven't created the syllabus tables yet, run SETUP_DATABASE.sql first
-- =====================================================

-- Check if syllabus_topics exists, create minimal structure if not
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'syllabus_years') THEN
    CREATE TABLE syllabus_years (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      subject_slug text NOT NULL,
      name text NOT NULL,
      display_order integer DEFAULT 1,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    );
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'syllabus_terms') THEN
    CREATE TABLE syllabus_terms (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      year_id uuid REFERENCES syllabus_years(id) ON DELETE CASCADE NOT NULL,
      name text NOT NULL,
      display_order integer DEFAULT 1,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    );
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'syllabus_topics') THEN
    CREATE TABLE syllabus_topics (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      term_id uuid REFERENCES syllabus_terms(id) ON DELETE CASCADE NOT NULL,
      title text NOT NULL,
      description text,
      display_order integer DEFAULT 1,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    );
  END IF;
END $$;

-- 1. Create difficult_concepts table (main concepts)
-- Links to syllabus_topics for topic-based concepts
-- topic_id = NULL means it's a "General Concept"
CREATE TABLE IF NOT EXISTS difficult_concepts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_slug text NOT NULL,
  topic_id uuid REFERENCES syllabus_topics(id) ON DELETE SET NULL, -- NULL = General Concept
  title text NOT NULL,
  description text,
  difficulty_level text NOT NULL DEFAULT 'medium' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  category text, -- For general concepts: 'Fundamentals', 'Problem Solving', 'Exam Tips', etc.
  thumbnail_url text,
  display_order integer NOT NULL DEFAULT 1,
  is_published boolean DEFAULT true,
  view_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 1b. Add new columns if table already exists (for upgrades)
DO $$
BEGIN
  -- Add topic_id column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'difficult_concepts' AND column_name = 'topic_id'
  ) THEN
    ALTER TABLE difficult_concepts 
    ADD COLUMN topic_id uuid REFERENCES syllabus_topics(id) ON DELETE SET NULL;
  END IF;
  
  -- Add category column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'difficult_concepts' AND column_name = 'category'
  ) THEN
    ALTER TABLE difficult_concepts 
    ADD COLUMN category text;
  END IF;
END $$;

-- 2. Create concept_explanations table (written explanations)
CREATE TABLE IF NOT EXISTS concept_explanations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id uuid REFERENCES difficult_concepts(id) ON DELETE CASCADE NOT NULL,
  section_title text NOT NULL,
  content text NOT NULL,
  section_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. Create concept_videos table (video explanations)
CREATE TABLE IF NOT EXISTS concept_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id uuid REFERENCES difficult_concepts(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  video_url text NOT NULL,
  video_type text NOT NULL DEFAULT 'youtube' CHECK (video_type IN ('youtube', 'upload')),
  duration_seconds integer,
  thumbnail_url text,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Create concept_key_points table (tips, warnings, etc.)
CREATE TABLE IF NOT EXISTS concept_key_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id uuid REFERENCES difficult_concepts(id) ON DELETE CASCADE NOT NULL,
  point_text text NOT NULL,
  point_type text NOT NULL DEFAULT 'tip' CHECK (point_type IN ('tip', 'warning', 'important', 'example')),
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- 5. Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_difficult_concepts_subject ON difficult_concepts(subject_slug);
CREATE INDEX IF NOT EXISTS idx_difficult_concepts_topic ON difficult_concepts(topic_id);
CREATE INDEX IF NOT EXISTS idx_difficult_concepts_published ON difficult_concepts(is_published);
CREATE INDEX IF NOT EXISTS idx_difficult_concepts_category ON difficult_concepts(category);
CREATE INDEX IF NOT EXISTS idx_concept_explanations_concept ON concept_explanations(concept_id);
CREATE INDEX IF NOT EXISTS idx_concept_videos_concept ON concept_videos(concept_id);
CREATE INDEX IF NOT EXISTS idx_concept_key_points_concept ON concept_key_points(concept_id);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE difficult_concepts ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_explanations ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_key_points ENABLE ROW LEVEL SECURITY;

-- 7. Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view published concepts" ON difficult_concepts;
DROP POLICY IF EXISTS "Authenticated users can view all concepts" ON difficult_concepts;
DROP POLICY IF EXISTS "Authenticated users can insert concepts" ON difficult_concepts;
DROP POLICY IF EXISTS "Authenticated users can update concepts" ON difficult_concepts;
DROP POLICY IF EXISTS "Authenticated users can delete concepts" ON difficult_concepts;

DROP POLICY IF EXISTS "Anyone can view concept explanations" ON concept_explanations;
DROP POLICY IF EXISTS "Authenticated users can insert explanations" ON concept_explanations;
DROP POLICY IF EXISTS "Authenticated users can update explanations" ON concept_explanations;
DROP POLICY IF EXISTS "Authenticated users can delete explanations" ON concept_explanations;

DROP POLICY IF EXISTS "Anyone can view concept videos" ON concept_videos;
DROP POLICY IF EXISTS "Authenticated users can insert videos" ON concept_videos;
DROP POLICY IF EXISTS "Authenticated users can update videos" ON concept_videos;
DROP POLICY IF EXISTS "Authenticated users can delete videos" ON concept_videos;

DROP POLICY IF EXISTS "Anyone can view concept key points" ON concept_key_points;
DROP POLICY IF EXISTS "Authenticated users can insert key points" ON concept_key_points;
DROP POLICY IF EXISTS "Authenticated users can update key points" ON concept_key_points;
DROP POLICY IF EXISTS "Authenticated users can delete key points" ON concept_key_points;

-- 8. Create RLS policies
-- Public read for published concepts
CREATE POLICY "Anyone can view published concepts" ON difficult_concepts
  FOR SELECT USING (is_published = true);

-- Authenticated can view all (for admin)
CREATE POLICY "Authenticated users can view all concepts" ON difficult_concepts
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert concepts" ON difficult_concepts
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update concepts" ON difficult_concepts
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete concepts" ON difficult_concepts
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Explanations
CREATE POLICY "Anyone can view concept explanations" ON concept_explanations
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert explanations" ON concept_explanations
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update explanations" ON concept_explanations
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete explanations" ON concept_explanations
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Videos
CREATE POLICY "Anyone can view concept videos" ON concept_videos
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert videos" ON concept_videos
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update videos" ON concept_videos
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete videos" ON concept_videos
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Key points
CREATE POLICY "Anyone can view concept key points" ON concept_key_points
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert key points" ON concept_key_points
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update key points" ON concept_key_points
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete key points" ON concept_key_points
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- 9. Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_difficult_concepts_updated_at ON difficult_concepts;
CREATE TRIGGER update_difficult_concepts_updated_at
  BEFORE UPDATE ON difficult_concepts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_concept_explanations_updated_at ON concept_explanations;
CREATE TRIGGER update_concept_explanations_updated_at
  BEFORE UPDATE ON concept_explanations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_concept_videos_updated_at ON concept_videos;
CREATE TRIGGER update_concept_videos_updated_at
  BEFORE UPDATE ON concept_videos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- HELPER VIEW: Get concepts with topic info
-- =====================================================
CREATE OR REPLACE VIEW concepts_with_topic_info AS
SELECT 
  dc.*,
  st.title as topic_title,
  st.term_id,
  sterm.name as term_name,
  sterm.year_id,
  sy.name as year_name,
  (SELECT COUNT(*) FROM concept_videos WHERE concept_id = dc.id) as video_count,
  (SELECT COUNT(*) FROM concept_explanations WHERE concept_id = dc.id) as explanation_count
FROM difficult_concepts dc
LEFT JOIN syllabus_topics st ON dc.topic_id = st.id
LEFT JOIN syllabus_terms sterm ON st.term_id = sterm.id
LEFT JOIN syllabus_years sy ON sterm.year_id = sy.id;

-- =====================================================
-- GENERAL CONCEPT CATEGORIES (suggested values)
-- =====================================================
-- 'Fundamentals' - Basic concepts that apply across topics
-- 'Problem Solving' - General problem-solving strategies
-- 'Exam Strategies' - Tips for exams and WASSCE
-- 'Common Mistakes' - Frequently made errors
-- 'Real-World Applications' - How concepts apply to real life

-- =====================================================
-- VERIFICATION
-- =====================================================
-- SELECT table_name FROM information_schema.tables 
-- WHERE table_schema = 'public' 
-- AND (table_name LIKE 'concept%' OR table_name = 'difficult_concepts');

-- Check the view works:
-- SELECT * FROM concepts_with_topic_info LIMIT 5;
