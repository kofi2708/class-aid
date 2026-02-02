-- Run this in Supabase SQL Editor to create the videos storage bucket

-- First, insert the bucket (if it doesn't exist)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'videos',
  'videos',
  true,  -- public bucket so videos can be accessed
  524288000,  -- 500MB limit per file (for longer educational videos)
  ARRAY['video/mp4', 'video/quicktime', 'video/x-m4v', 'video/webm', 'video/mpeg', 'video/x-msvideo', 'video/x-ms-wmv', 'video/x-matroska', 'video/3gpp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 524288000,
  allowed_mime_types = ARRAY['video/mp4', 'video/quicktime', 'video/x-m4v', 'video/webm', 'video/mpeg', 'video/x-msvideo', 'video/x-ms-wmv', 'video/x-matroska', 'video/3gpp'];

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated delete" ON storage.objects;

-- Policy: Allow authenticated users to upload videos
CREATE POLICY "Allow authenticated uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'videos');

-- Policy: Allow public to view/download videos
CREATE POLICY "Allow public read access"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'videos');

-- Policy: Allow authenticated users to delete their uploads
CREATE POLICY "Allow authenticated delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'videos');
