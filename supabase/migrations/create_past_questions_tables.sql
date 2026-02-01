-- Past Questions Tables Migration
-- Run this in your Supabase SQL Editor to create the required tables

-- Create past_question_topics table
CREATE TABLE IF NOT EXISTS past_question_topics (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '📝',
  questions_count INTEGER NOT NULL DEFAULT 0,
  years_available TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  subject_slug TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create past_questions table
CREATE TABLE IF NOT EXISTS past_questions (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES past_question_topics(id) ON DELETE CASCADE,
  year TEXT NOT NULL,
  question_number TEXT NOT NULL,
  question_text TEXT NOT NULL,
  options TEXT[],
  solution_steps TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  final_answer TEXT NOT NULL,
  explanation TEXT,
  video_url TEXT,
  video_duration TEXT,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  marks INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_past_question_topics_subject ON past_question_topics(subject_slug);
CREATE INDEX IF NOT EXISTS idx_past_questions_topic ON past_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_past_questions_year ON past_questions(year);
CREATE INDEX IF NOT EXISTS idx_past_questions_difficulty ON past_questions(difficulty);

-- Enable Row Level Security
ALTER TABLE past_question_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_questions ENABLE ROW LEVEL SECURITY;

-- Create policies for read access (public)
CREATE POLICY "Allow public read access on past_question_topics"
  ON past_question_topics
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access on past_questions"
  ON past_questions
  FOR SELECT
  USING (true);

-- Create policies for insert/update/delete
-- Note: For testing, we allow all operations. In production, restrict to admin users.

-- Allow all operations for testing (you can restrict later)
CREATE POLICY "Allow all insert on past_question_topics"
  ON past_question_topics
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow all update on past_question_topics"
  ON past_question_topics
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete on past_question_topics"
  ON past_question_topics
  FOR DELETE
  USING (true);

CREATE POLICY "Allow all insert on past_questions"
  ON past_questions
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow all update on past_questions"
  ON past_questions
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete on past_questions"
  ON past_questions
  FOR DELETE
  USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to auto-update updated_at
DROP TRIGGER IF EXISTS update_past_question_topics_updated_at ON past_question_topics;
CREATE TRIGGER update_past_question_topics_updated_at
  BEFORE UPDATE ON past_question_topics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_past_questions_updated_at ON past_questions;
CREATE TRIGGER update_past_questions_updated_at
  BEFORE UPDATE ON past_questions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions for anon users to read
GRANT SELECT ON past_question_topics TO anon;
GRANT SELECT ON past_questions TO anon;

-- Grant full permissions for authenticated users
GRANT ALL ON past_question_topics TO authenticated;
GRANT ALL ON past_questions TO authenticated;
