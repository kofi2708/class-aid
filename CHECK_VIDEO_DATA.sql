-- =====================================================
-- CHECK VIDEO DATA AND STORAGE
-- Run this in Supabase SQL Editor to diagnose video issues
-- =====================================================

-- 1. Check all videos in the database
SELECT 
  pqv.id,
  pqv.question_id,
  pqv.title,
  pqv.video_url,
  pqv.created_at,
  pq.question_text
FROM past_question_videos pqv
LEFT JOIN past_questions pq ON pq.id = pqv.question_id
ORDER BY pqv.created_at DESC;

-- 2. Check if video URLs are valid (should start with your Supabase URL)
SELECT 
  id,
  title,
  video_url,
  CASE 
    WHEN video_url IS NULL THEN 'NULL URL'
    WHEN video_url = '' THEN 'EMPTY URL'
    WHEN video_url LIKE 'https://%.supabase.co/storage/%' THEN 'VALID SUPABASE URL'
    WHEN video_url LIKE 'http%' THEN 'EXTERNAL URL'
    ELSE 'INVALID FORMAT'
  END as url_status
FROM past_question_videos;

-- 3. Check storage bucket exists and is public
-- Run this to see buckets (you need to check in Supabase Dashboard > Storage)
-- The bucket 'question-videos' should be PUBLIC for videos to be accessible

-- 4. Create public storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('question-videos', 'question-videos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 5. Set storage policies for the bucket
-- Allow anyone to read videos
DROP POLICY IF EXISTS "Public video access" ON storage.objects;
CREATE POLICY "Public video access"
ON storage.objects FOR SELECT
USING (bucket_id = 'question-videos');

-- Allow authenticated users to upload videos
DROP POLICY IF EXISTS "Authenticated users can upload videos" ON storage.objects;
CREATE POLICY "Authenticated users can upload videos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'question-videos' AND auth.role() = 'authenticated');

-- Allow authenticated users to update videos
DROP POLICY IF EXISTS "Authenticated users can update videos" ON storage.objects;
CREATE POLICY "Authenticated users can update videos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'question-videos' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete videos
DROP POLICY IF EXISTS "Authenticated users can delete videos" ON storage.objects;
CREATE POLICY "Authenticated users can delete videos"
ON storage.objects FOR DELETE
USING (bucket_id = 'question-videos' AND auth.role() = 'authenticated');

-- 6. Verify the bucket is now public
SELECT id, name, public FROM storage.buckets WHERE id = 'question-videos';
