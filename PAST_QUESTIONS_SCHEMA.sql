-- =====================================================
-- PAST QUESTIONS DATABASE SCHEMA
-- Questions grouped by syllabus topics
-- Run these queries in your Supabase SQL Editor
-- =====================================================

-- =====================================================
-- STEP 1: Create Main Tables
-- =====================================================

-- 1. Past Questions Table (main questions)
CREATE TABLE IF NOT EXISTS past_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_slug text NOT NULL,
  topic_id uuid REFERENCES syllabus_topics(id) ON DELETE SET NULL,
  question_type text NOT NULL CHECK (question_type IN ('objective', 'essay')),
  question_text text NOT NULL,
  question_number integer, -- e.g., Question 1, Question 2
  exam_year integer, -- e.g., 2020, 2021, 2022
  marks integer DEFAULT 1, -- marks allocated
  difficulty_level text DEFAULT 'medium' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  display_order integer NOT NULL DEFAULT 1,
  is_published boolean DEFAULT true,
  view_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Question Options Table (for objective questions - A, B, C, D)
CREATE TABLE IF NOT EXISTS past_question_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES past_questions(id) ON DELETE CASCADE NOT NULL,
  option_letter text NOT NULL CHECK (option_letter IN ('A', 'B', 'C', 'D', 'E')),
  option_text text NOT NULL,
  is_correct boolean DEFAULT false,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- 3. Question Answers Table (written explanations)
CREATE TABLE IF NOT EXISTS past_question_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES past_questions(id) ON DELETE CASCADE NOT NULL,
  answer_text text NOT NULL, -- The actual answer
  explanation text, -- Detailed explanation of why this is the answer
  steps text, -- Step by step solution (for math/science)
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Question Videos Table (video explanations uploaded from gallery)
CREATE TABLE IF NOT EXISTS past_question_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES past_questions(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  video_url text NOT NULL, -- URL from Supabase storage
  thumbnail_url text,
  duration_seconds integer,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =====================================================
-- STEP 2: Add columns if tables already exist
-- =====================================================

DO $$
BEGIN
  -- Add topic_id if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'topic_id'
  ) THEN
    ALTER TABLE past_questions 
    ADD COLUMN topic_id uuid REFERENCES syllabus_topics(id) ON DELETE SET NULL;
  END IF;
  
  -- Add exam_year if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'exam_year'
  ) THEN
    ALTER TABLE past_questions ADD COLUMN exam_year integer;
  END IF;
  
  -- Add marks if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'marks'
  ) THEN
    ALTER TABLE past_questions ADD COLUMN marks integer DEFAULT 1;
  END IF;
END $$;

-- =====================================================
-- STEP 3: Create Indexes
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_past_questions_subject ON past_questions(subject_slug);
CREATE INDEX IF NOT EXISTS idx_past_questions_topic ON past_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_past_questions_type ON past_questions(question_type);
CREATE INDEX IF NOT EXISTS idx_past_questions_year ON past_questions(exam_year);
CREATE INDEX IF NOT EXISTS idx_past_questions_published ON past_questions(is_published);
CREATE INDEX IF NOT EXISTS idx_question_options_question ON past_question_options(question_id);
CREATE INDEX IF NOT EXISTS idx_question_answers_question ON past_question_answers(question_id);
CREATE INDEX IF NOT EXISTS idx_question_videos_question ON past_question_videos(question_id);

-- =====================================================
-- STEP 4: Enable RLS
-- =====================================================

ALTER TABLE past_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_videos ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- STEP 5: Drop existing policies (if any)
-- =====================================================

DROP POLICY IF EXISTS "Anyone can view published questions" ON past_questions;
DROP POLICY IF EXISTS "Authenticated users can view all questions" ON past_questions;
DROP POLICY IF EXISTS "Authenticated users can insert questions" ON past_questions;
DROP POLICY IF EXISTS "Authenticated users can update questions" ON past_questions;
DROP POLICY IF EXISTS "Authenticated users can delete questions" ON past_questions;

DROP POLICY IF EXISTS "Anyone can view question options" ON past_question_options;
DROP POLICY IF EXISTS "Authenticated users can manage options" ON past_question_options;

DROP POLICY IF EXISTS "Anyone can view question answers" ON past_question_answers;
DROP POLICY IF EXISTS "Authenticated users can manage answers" ON past_question_answers;

DROP POLICY IF EXISTS "Anyone can view question videos" ON past_question_videos;
DROP POLICY IF EXISTS "Authenticated users can manage videos" ON past_question_videos;

-- =====================================================
-- STEP 6: Create RLS Policies
-- =====================================================

-- Past Questions Policies
CREATE POLICY "Anyone can view published questions" ON past_questions
  FOR SELECT USING (is_published = true);

CREATE POLICY "Authenticated users can view all questions" ON past_questions
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert questions" ON past_questions
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update questions" ON past_questions
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete questions" ON past_questions
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Question Options Policies
CREATE POLICY "Anyone can view question options" ON past_question_options
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert options" ON past_question_options
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update options" ON past_question_options
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete options" ON past_question_options
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Question Answers Policies
CREATE POLICY "Anyone can view question answers" ON past_question_answers
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert answers" ON past_question_answers
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update answers" ON past_question_answers
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete answers" ON past_question_answers
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Question Videos Policies
CREATE POLICY "Anyone can view question videos" ON past_question_videos
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert videos" ON past_question_videos
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update videos" ON past_question_videos
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete videos" ON past_question_videos
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- =====================================================
-- STEP 7: Create Updated At Trigger
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_past_questions_updated_at ON past_questions;
CREATE TRIGGER update_past_questions_updated_at
  BEFORE UPDATE ON past_questions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_question_answers_updated_at ON past_question_answers;
CREATE TRIGGER update_question_answers_updated_at
  BEFORE UPDATE ON past_question_answers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_question_videos_updated_at ON past_question_videos;
CREATE TRIGGER update_question_videos_updated_at
  BEFORE UPDATE ON past_question_videos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- STEP 8: Create Storage Bucket for Videos
-- =====================================================

-- Run this in SQL Editor to create the storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('question-videos', 'question-videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for question videos
DROP POLICY IF EXISTS "Anyone can view question videos files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload question videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update question videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete question videos" ON storage.objects;

CREATE POLICY "Anyone can view question videos files" ON storage.objects
  FOR SELECT USING (bucket_id = 'question-videos');

CREATE POLICY "Authenticated users can upload question videos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'question-videos' AND auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update question videos" ON storage.objects
  FOR UPDATE USING (bucket_id = 'question-videos' AND auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete question videos" ON storage.objects
  FOR DELETE USING (bucket_id = 'question-videos' AND auth.uid() IS NOT NULL);

-- =====================================================
-- HELPER VIEW: Get questions with topic info
-- =====================================================

CREATE OR REPLACE VIEW questions_with_topic_info AS
SELECT 
  pq.*,
  st.title as topic_title,
  st.term_id,
  sterm.name as term_name,
  sterm.year_id,
  sy.name as year_name,
  (SELECT COUNT(*) FROM past_question_options WHERE question_id = pq.id) as options_count,
  (SELECT COUNT(*) FROM past_question_answers WHERE question_id = pq.id) as answers_count,
  (SELECT COUNT(*) FROM past_question_videos WHERE question_id = pq.id) as videos_count
FROM past_questions pq
LEFT JOIN syllabus_topics st ON pq.topic_id = st.id
LEFT JOIN syllabus_terms sterm ON st.term_id = sterm.id
LEFT JOIN syllabus_years sy ON sterm.year_id = sy.id;

-- =====================================================
-- VERIFICATION
-- =====================================================
-- SELECT table_name FROM information_schema.tables 
-- WHERE table_schema = 'public' 
-- AND table_name LIKE 'past_question%';

-- Check the view works:
-- SELECT * FROM questions_with_topic_info LIMIT 5;
