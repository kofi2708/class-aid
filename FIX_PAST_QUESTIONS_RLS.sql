-- =====================================================
-- FIX PAST QUESTIONS RLS POLICIES
-- Run this in Supabase SQL Editor to fix permission issues
-- =====================================================

-- First, disable RLS on all past question tables (simpler approach for admin-managed content)
ALTER TABLE past_questions DISABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_options DISABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_answers DISABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_videos DISABLE ROW LEVEL SECURITY;

-- Grant all permissions to authenticated users
GRANT ALL ON past_questions TO authenticated;
GRANT ALL ON past_question_options TO authenticated;
GRANT ALL ON past_question_answers TO authenticated;
GRANT ALL ON past_question_videos TO authenticated;

-- Grant select to anon users (for reading questions)
GRANT SELECT ON past_questions TO anon;
GRANT SELECT ON past_question_options TO anon;
GRANT SELECT ON past_question_answers TO anon;
GRANT SELECT ON past_question_videos TO anon;

-- If you prefer to keep RLS enabled, uncomment the following instead:
-- (This allows all authenticated users full access, anon users read-only)

/*
-- Enable RLS
ALTER TABLE past_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_question_videos ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "past_questions_select" ON past_questions;
DROP POLICY IF EXISTS "past_questions_insert" ON past_questions;
DROP POLICY IF EXISTS "past_questions_update" ON past_questions;
DROP POLICY IF EXISTS "past_questions_delete" ON past_questions;

DROP POLICY IF EXISTS "past_question_options_select" ON past_question_options;
DROP POLICY IF EXISTS "past_question_options_insert" ON past_question_options;
DROP POLICY IF EXISTS "past_question_options_update" ON past_question_options;
DROP POLICY IF EXISTS "past_question_options_delete" ON past_question_options;

DROP POLICY IF EXISTS "past_question_answers_select" ON past_question_answers;
DROP POLICY IF EXISTS "past_question_answers_insert" ON past_question_answers;
DROP POLICY IF EXISTS "past_question_answers_update" ON past_question_answers;
DROP POLICY IF EXISTS "past_question_answers_delete" ON past_question_answers;

DROP POLICY IF EXISTS "past_question_videos_select" ON past_question_videos;
DROP POLICY IF EXISTS "past_question_videos_insert" ON past_question_videos;
DROP POLICY IF EXISTS "past_question_videos_update" ON past_question_videos;
DROP POLICY IF EXISTS "past_question_videos_delete" ON past_question_videos;

-- Create policies for past_questions
CREATE POLICY "past_questions_select" ON past_questions FOR SELECT USING (true);
CREATE POLICY "past_questions_insert" ON past_questions FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "past_questions_update" ON past_questions FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "past_questions_delete" ON past_questions FOR DELETE USING (auth.role() = 'authenticated');

-- Create policies for past_question_options
CREATE POLICY "past_question_options_select" ON past_question_options FOR SELECT USING (true);
CREATE POLICY "past_question_options_insert" ON past_question_options FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "past_question_options_update" ON past_question_options FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "past_question_options_delete" ON past_question_options FOR DELETE USING (auth.role() = 'authenticated');

-- Create policies for past_question_answers
CREATE POLICY "past_question_answers_select" ON past_question_answers FOR SELECT USING (true);
CREATE POLICY "past_question_answers_insert" ON past_question_answers FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "past_question_answers_update" ON past_question_answers FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "past_question_answers_delete" ON past_question_answers FOR DELETE USING (auth.role() = 'authenticated');

-- Create policies for past_question_videos
CREATE POLICY "past_question_videos_select" ON past_question_videos FOR SELECT USING (true);
CREATE POLICY "past_question_videos_insert" ON past_question_videos FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "past_question_videos_update" ON past_question_videos FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "past_question_videos_delete" ON past_question_videos FOR DELETE USING (auth.role() = 'authenticated');
*/

-- Verify tables have RLS disabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename LIKE 'past_question%';
