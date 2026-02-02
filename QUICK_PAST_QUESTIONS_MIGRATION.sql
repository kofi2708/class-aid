-- =====================================================
-- QUICK MIGRATION: Add missing columns to past_questions
-- Run this in Supabase SQL Editor
-- =====================================================

-- Add question_type column
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS question_type text DEFAULT 'objective' 
CHECK (question_type IN ('objective', 'essay'));

-- Add subject_slug column if missing
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS subject_slug text;

-- Add topic_id column if missing (references syllabus_topics)
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS topic_id uuid REFERENCES syllabus_topics(id) ON DELETE SET NULL;

-- Add exam_year column
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS exam_year integer;

-- Add marks column
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS marks integer DEFAULT 1;

-- Add difficulty_level column
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS difficulty_level text DEFAULT 'medium' 
CHECK (difficulty_level IN ('easy', 'medium', 'hard'));

-- Add is_published column
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS is_published boolean DEFAULT true;

-- Add display_order column
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS display_order integer DEFAULT 1;

-- Add view_count column
ALTER TABLE past_questions 
ADD COLUMN IF NOT EXISTS view_count integer DEFAULT 0;

-- =====================================================
-- Create related tables if they don't exist
-- =====================================================

-- Question Options (for objective questions - A, B, C, D)
CREATE TABLE IF NOT EXISTS past_question_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id text REFERENCES past_questions(id) ON DELETE CASCADE NOT NULL,
  option_letter text NOT NULL CHECK (option_letter IN ('A', 'B', 'C', 'D', 'E')),
  option_text text NOT NULL,
  is_correct boolean DEFAULT false,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Question Answers (written explanations)
CREATE TABLE IF NOT EXISTS past_question_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id text REFERENCES past_questions(id) ON DELETE CASCADE NOT NULL,
  answer_text text,
  explanation text,
  steps text,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Question Videos (video explanations)
CREATE TABLE IF NOT EXISTS past_question_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id text REFERENCES past_questions(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  video_url text NOT NULL,
  thumbnail_url text,
  duration_seconds integer,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =====================================================
-- Create Indexes
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_past_questions_subject ON past_questions(subject_slug);
CREATE INDEX IF NOT EXISTS idx_past_questions_topic ON past_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_past_questions_type ON past_questions(question_type);
CREATE INDEX IF NOT EXISTS idx_past_questions_published ON past_questions(is_published);
CREATE INDEX IF NOT EXISTS idx_past_question_options_question ON past_question_options(question_id);
CREATE INDEX IF NOT EXISTS idx_past_question_answers_question ON past_question_answers(question_id);
CREATE INDEX IF NOT EXISTS idx_past_question_videos_question ON past_question_videos(question_id);

-- =====================================================
-- Create Storage Bucket for Videos
-- =====================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('question-videos', 'question-videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policy for video uploads
DROP POLICY IF EXISTS "Allow public read access for question videos" ON storage.objects;
CREATE POLICY "Allow public read access for question videos"
ON storage.objects FOR SELECT
USING (bucket_id = 'question-videos');

DROP POLICY IF EXISTS "Allow authenticated users to upload question videos" ON storage.objects;
CREATE POLICY "Allow authenticated users to upload question videos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'question-videos');

-- =====================================================
-- Enable RLS
-- =====================================================

ALTER TABLE past_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_videos ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Public can view published questions" ON past_questions;
CREATE POLICY "Public can view published questions" ON past_questions
FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Authenticated users can manage questions" ON past_questions;
CREATE POLICY "Authenticated users can manage questions" ON past_questions
FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public can view question options" ON past_question_options;
CREATE POLICY "Public can view question options" ON past_question_options
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage options" ON past_question_options;
CREATE POLICY "Authenticated users can manage options" ON past_question_options
FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public can view question answers" ON past_question_answers;
CREATE POLICY "Public can view question answers" ON past_question_answers
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage answers" ON past_question_answers;
CREATE POLICY "Authenticated users can manage answers" ON past_question_answers
FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public can view question videos" ON past_question_videos;
CREATE POLICY "Public can view question videos" ON past_question_videos
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage videos" ON past_question_videos;
CREATE POLICY "Authenticated users can manage videos" ON past_question_videos
FOR ALL USING (auth.role() = 'authenticated');

SELECT 'Migration complete! Past Questions schema updated.' as status;
