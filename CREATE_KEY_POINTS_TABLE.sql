-- =====================================================
-- KEY POINTS TABLE SETUP
-- Run this in Supabase SQL Editor to ensure key points table exists
-- =====================================================

-- Create concept_key_points table if it doesn't exist
CREATE TABLE IF NOT EXISTS concept_key_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id uuid REFERENCES difficult_concepts(id) ON DELETE CASCADE NOT NULL,
  point_text text NOT NULL,
  point_type text NOT NULL DEFAULT 'tip' CHECK (point_type IN ('tip', 'warning', 'important', 'example')),
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_concept_key_points_concept ON concept_key_points(concept_id);

-- Enable Row Level Security
ALTER TABLE concept_key_points ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Anyone can view concept key points" ON concept_key_points;
DROP POLICY IF EXISTS "Authenticated users can insert key points" ON concept_key_points;
DROP POLICY IF EXISTS "Authenticated users can update key points" ON concept_key_points;
DROP POLICY IF EXISTS "Authenticated users can delete key points" ON concept_key_points;

-- Create RLS policies
-- Anyone can read key points
CREATE POLICY "Anyone can view concept key points" ON concept_key_points
  FOR SELECT USING (true);

-- Authenticated users can add key points
CREATE POLICY "Authenticated users can insert key points" ON concept_key_points
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Authenticated users can update key points
CREATE POLICY "Authenticated users can update key points" ON concept_key_points
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Authenticated users can delete key points
CREATE POLICY "Authenticated users can delete key points" ON concept_key_points
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- =====================================================
-- VERIFICATION
-- =====================================================
-- Run this to check if the table was created:
-- SELECT * FROM concept_key_points LIMIT 5;

-- Check table structure:
-- SELECT column_name, data_type, is_nullable 
-- FROM information_schema.columns 
-- WHERE table_name = 'concept_key_points';
