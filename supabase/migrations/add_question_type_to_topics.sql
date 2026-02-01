-- Add question_type column to past_question_topics table
-- This migration adds support for categorizing topics by question type (objective, essay, practical)

-- Add the question_type column with a default value
ALTER TABLE past_question_topics 
ADD COLUMN IF NOT EXISTS question_type TEXT NOT NULL DEFAULT 'objective' 
CHECK (question_type IN ('objective', 'essay', 'practical'));

-- Create an index for faster filtering by question type
CREATE INDEX IF NOT EXISTS idx_past_question_topics_question_type ON past_question_topics(question_type);

-- Create a composite index for filtering by subject and question type together
CREATE INDEX IF NOT EXISTS idx_past_question_topics_subject_type ON past_question_topics(subject_slug, question_type);

-- Update existing records to infer question type from topic ID patterns (best effort)
-- This helps migrate existing data
UPDATE past_question_topics
SET question_type = CASE
  -- Topics ending with '-obj' are objective
  WHEN id LIKE '%-obj' THEN 'objective'
  -- Topics ending with '-essay' are essay
  WHEN id LIKE '%-essay' THEN 'essay'
  -- Topics ending with '-prac' or '-practical' are practical
  WHEN id LIKE '%-prac' OR id LIKE '%-practical' THEN 'practical'
  -- Topics with 'experiment', 'lab', or 'practical' in the title are practical
  WHEN LOWER(title) LIKE '%experiment%' OR LOWER(title) LIKE '%lab%' OR LOWER(title) LIKE '%practical%' THEN 'practical'
  -- Default to essay for topics without clear indicators
  ELSE 'essay'
END
WHERE question_type = 'objective'; -- Only update records that still have the default value

COMMENT ON COLUMN past_question_topics.question_type IS 'Type of questions in this topic: objective (multiple choice), essay (structured response), or practical (lab/experiment)';
