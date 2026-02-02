-- =====================================================
-- FIX DUPLICATE VIDEO BUCKETS
-- Run this in Supabase SQL Editor
-- =====================================================

-- 1. Check all buckets with "question-videos" in the name
SELECT id, name, public, created_at, owner 
FROM storage.buckets 
WHERE name LIKE '%question%' OR id LIKE '%question%'
ORDER BY created_at;

-- 2. Check which bucket has the working videos (your colleague's)
-- Look at the files in each bucket
SELECT 
  bucket_id,
  name,
  created_at,
  metadata
FROM storage.objects 
WHERE bucket_id LIKE '%question%'
ORDER BY created_at DESC
LIMIT 20;

-- 3. If you find the correct bucket ID, update your code to use it
-- Or delete the broken bucket and rename the working one

-- =====================================================
-- OPTION A: If your bucket is broken, delete it and use colleague's
-- =====================================================

-- First, check which bucket ID is yours (the broken one)
-- Then uncomment and run these lines with the correct bucket_id:

-- Delete all objects in the broken bucket first
-- DELETE FROM storage.objects WHERE bucket_id = 'YOUR_BROKEN_BUCKET_ID';

-- Then delete the bucket itself
-- DELETE FROM storage.buckets WHERE id = 'YOUR_BROKEN_BUCKET_ID';

-- =====================================================
-- OPTION B: Make sure only one bucket called 'question-videos' exists
-- =====================================================

-- Check if there are truly duplicate buckets
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE name = 'question-videos' OR id = 'question-videos';

-- The bucket should have:
-- - id: 'question-videos'
-- - name: 'question-videos' 
-- - public: true

-- If there's a different bucket ID that works, update it to be the main one:
-- UPDATE storage.buckets SET id = 'question-videos', name = 'question-videos' WHERE id = 'working_bucket_id';

-- =====================================================
-- TEST: Upload a test file to verify the bucket works
-- =====================================================
-- This is better done through the Supabase Dashboard:
-- 1. Go to Storage
-- 2. Find the working bucket
-- 3. Upload a small test video (MP4 format, under 5MB)
-- 4. Try to preview it - if it plays, the bucket is configured correctly
