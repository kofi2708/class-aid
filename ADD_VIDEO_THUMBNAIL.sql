-- =====================================================
-- ADD THUMBNAIL SUPPORT TO VIDEOS
-- Run this in Supabase SQL Editor
-- =====================================================

-- Add thumbnail_url column if it doesn't exist
ALTER TABLE past_question_videos 
ADD COLUMN IF NOT EXISTS thumbnail_url text;

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'past_question_videos' 
AND column_name = 'thumbnail_url';

-- Done! Now videos will store thumbnails alongside the video
