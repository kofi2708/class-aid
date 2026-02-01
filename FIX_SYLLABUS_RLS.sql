-- =====================================================
-- FIX SYLLABUS RLS POLICIES
-- Run this in Supabase SQL Editor to allow authenticated users to manage syllabus
-- =====================================================

-- Option 1: Allow ALL authenticated users to manage syllabus (easier for testing)
-- Drop existing restrictive policies first

-- Drop old policies for syllabus_years
DROP POLICY IF EXISTS "Admins can insert syllabus years" ON syllabus_years;
DROP POLICY IF EXISTS "Admins can update syllabus years" ON syllabus_years;
DROP POLICY IF EXISTS "Admins can delete syllabus years" ON syllabus_years;

-- Drop old policies for syllabus_terms
DROP POLICY IF EXISTS "Admins can insert syllabus terms" ON syllabus_terms;
DROP POLICY IF EXISTS "Admins can update syllabus terms" ON syllabus_terms;
DROP POLICY IF EXISTS "Admins can delete syllabus terms" ON syllabus_terms;

-- Drop old policies for syllabus_topics
DROP POLICY IF EXISTS "Admins can insert syllabus topics" ON syllabus_topics;
DROP POLICY IF EXISTS "Admins can update syllabus topics" ON syllabus_topics;
DROP POLICY IF EXISTS "Admins can delete syllabus topics" ON syllabus_topics;

-- =====================================================
-- Create new permissive policies for authenticated users
-- =====================================================

-- Policies for syllabus_years
CREATE POLICY "Authenticated users can insert syllabus years" ON syllabus_years
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update syllabus years" ON syllabus_years
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete syllabus years" ON syllabus_years
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Policies for syllabus_terms
CREATE POLICY "Authenticated users can insert syllabus terms" ON syllabus_terms
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update syllabus terms" ON syllabus_terms
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete syllabus terms" ON syllabus_terms
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Policies for syllabus_topics
CREATE POLICY "Authenticated users can insert syllabus topics" ON syllabus_topics
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update syllabus topics" ON syllabus_topics
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete syllabus topics" ON syllabus_topics
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- =====================================================
-- VERIFICATION
-- =====================================================
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  cmd 
FROM pg_policies 
WHERE tablename LIKE 'syllabus%'
ORDER BY tablename, cmd;
