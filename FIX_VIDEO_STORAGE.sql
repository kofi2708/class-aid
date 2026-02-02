-- =====================================================
-- FIX VIDEO STORAGE - COMPLETE SETUP
-- Run this in Supabase SQL Editor
-- =====================================================

-- STEP 1: First, go to Supabase Dashboard > Storage
-- Make sure you have a bucket called "question-videos" with Public = ON
-- If not, create it first!

-- =====================================================
-- STEP 2: Check existing buckets
-- =====================================================

SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE name LIKE '%question%' OR name LIKE '%video%';

-- =====================================================
-- STEP 3: Drop all existing policies for question-videos
-- =====================================================

DROP POLICY IF EXISTS "Anyone can view question-videos files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload question-videos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own question-videos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own question-videos" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Upload" ON storage.objects;
DROP POLICY IF EXISTS "Owner Update" ON storage.objects;
DROP POLICY IF EXISTS "Owner Delete" ON storage.objects;

-- =====================================================
-- STEP 4: Create proper storage policies
-- =====================================================

-- Policy 1: Anyone can view files (needed for public playback)
CREATE POLICY "Anyone can view question-videos files"
ON storage.objects FOR SELECT
USING (bucket_id = 'question-videos');

-- Policy 2: All authenticated users can upload
CREATE POLICY "Authenticated users can upload question-videos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'question-videos' 
  AND auth.role() = 'authenticated'
);

-- Policy 3: Users can update their own files
CREATE POLICY "Users can update their own question-videos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'question-videos' 
  AND auth.uid() = owner
);

-- Policy 4: Users can delete their own files
CREATE POLICY "Users can delete their own question-videos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'question-videos' 
  AND auth.uid() = owner
);

-- =====================================================
-- STEP 5: Verify the policies were created
-- =====================================================

SELECT policyname, cmd 
FROM pg_policies 
WHERE tablename = 'objects' 
AND policyname LIKE '%question-videos%';

-- =====================================================
-- STEP 6: Check if bucket is public
-- =====================================================

SELECT id, name, public 
FROM storage.buckets 
WHERE id = 'question-videos' OR name = 'question-videos';

-- If public is FALSE, run this:
-- UPDATE storage.buckets SET public = true WHERE name = 'question-videos';

-- =====================================================
-- TROUBLESHOOTING
-- =====================================================

-- If you see multiple buckets, keep only one:
-- DELETE FROM storage.objects WHERE bucket_id = 'old_bucket_id';
-- DELETE FROM storage.buckets WHERE id = 'old_bucket_id';

-- To test upload is working, try uploading a file in Dashboard:
-- Go to Storage > question-videos > Upload a file
-- Then try to open/play it
