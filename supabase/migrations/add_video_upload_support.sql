-- Add support for video file uploads from mobile devices
-- This migration adds columns to support both YouTube links and direct video uploads

-- Add video_url column for uploaded video files (separate from youtube_url)
ALTER TABLE videos 
ADD COLUMN IF NOT EXISTS video_url TEXT;

-- Add upload_type to distinguish between YouTube and device uploads
ALTER TABLE videos 
ADD COLUMN IF NOT EXISTS upload_type TEXT DEFAULT 'youtube' 
CHECK (upload_type IN ('youtube', 'device'));

-- Add index for faster filtering by upload type
CREATE INDEX IF NOT EXISTS idx_videos_upload_type ON videos(upload_type);

-- Create Supabase Storage bucket for educational videos if it doesn't exist
-- Note: This needs to be run manually in Supabase dashboard Storage section
-- Bucket name: educational-videos
-- Public: true (for easy access)
-- File size limit: 100MB

COMMENT ON COLUMN videos.video_url IS 'URL to video file uploaded to Supabase Storage (for device uploads)';
COMMENT ON COLUMN videos.upload_type IS 'Source of video: youtube (YouTube link) or device (uploaded from mobile)';

-- Example query to create the storage bucket (run in Supabase dashboard):
-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('educational-videos', 'educational-videos', true)
-- ON CONFLICT (id) DO NOTHING;

-- Example storage policy to allow public access for reading:
-- CREATE POLICY "Public Access" 
-- ON storage.objects FOR SELECT 
-- USING (bucket_id = 'educational-videos');

-- Example storage policy to allow authenticated users to upload:
-- CREATE POLICY "Authenticated users can upload videos" 
-- ON storage.objects FOR INSERT 
-- WITH CHECK (bucket_id = 'educational-videos' AND auth.role() = 'authenticated');
