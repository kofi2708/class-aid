# Video Upload Feature Setup Guide

## Overview
The video upload feature now supports two modes:
1. **YouTube Link** - Traditional YouTube URL entry
2. **Upload from Device** - Upload video files directly from the mobile device

## Setup Instructions

### 1. Database Migration
Run the migration file to add necessary columns to the videos table:

```sql
-- File: supabase/migrations/add_video_upload_support.sql
```

Execute this in your Supabase SQL Editor.

### 2. Create Supabase Storage Bucket

#### Option A: Via Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to **Storage** section
3. Click **Create a new bucket**
4. Set the following:
   - **Name**: `educational-videos`
   - **Public bucket**: ✅ Enabled (for public access to videos)
   - **File size limit**: 100MB
5. Click **Create bucket**

#### Option B: Via SQL
Execute this in Supabase SQL Editor:

```sql
-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit) 
VALUES ('educational-videos', 'educational-videos', true, 104857600)
ON CONFLICT (id) DO NOTHING;
```

### 3. Set Storage Policies

Execute these policies in Supabase SQL Editor to control access:

```sql
-- Allow anyone to read videos (public access)
CREATE POLICY "Public Access to Videos" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'educational-videos');

-- Allow authenticated users (admins) to upload videos
CREATE POLICY "Authenticated users can upload videos" 
ON storage.objects FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'educational-videos');

-- Allow authenticated users to update their uploads
CREATE POLICY "Authenticated users can update videos" 
ON storage.objects FOR UPDATE 
TO authenticated
USING (bucket_id = 'educational-videos')
WITH CHECK (bucket_id = 'educational-videos');

-- Allow authenticated users to delete videos
CREATE POLICY "Authenticated users can delete videos" 
ON storage.objects FOR DELETE 
TO authenticated
USING (bucket_id = 'educational-videos');
```

### 4. Install Required Dependencies (Already Installed)

The following packages are required and already in your package.json:
- `expo-document-picker` - For selecting video files from device
- `expo-file-system` - For reading and uploading files

## Usage

### For Admins:
1. Navigate to the **Add Video** screen in the admin panel
2. Choose upload mode:
   - **YouTube Link**: Enter a YouTube URL (same as before)
   - **Upload from Device**: Select a video file from your mobile device
3. Fill in the video details (title, description, etc.)
4. Submit the form

### Upload Process:
When uploading from device:
1. Admin selects a video file (max 100MB)
2. File details are shown with a preview
3. On submit, the video is uploaded to Supabase Storage
4. Progress indicator shows upload status
5. The video URL is stored in the database

### Video Playback:
- YouTube videos: Use existing YouTube player
- Uploaded videos: Use the video URL from Supabase Storage with React Native Video or expo-av

## Database Schema Changes

### New Columns in `videos` table:

| Column | Type | Description |
|--------|------|-------------|
| `video_url` | TEXT | URL to uploaded video file in Supabase Storage |
| `upload_type` | TEXT | 'youtube' or 'device' to distinguish source |

### Updated Insert Query:
```sql
INSERT INTO videos (
  title,
  youtube_url,       -- NULL for device uploads
  video_url,         -- NULL for YouTube uploads
  description,
  duration,
  industrial_application,
  thumbnail_url,
  learning_zone_id,
  resource_category_id,
  is_published,
  views,
  published_at,
  upload_type        -- 'youtube' or 'device'
) VALUES (...);
```

## File Size Limits

- Maximum file size: **100MB**
- Recommended video formats: MP4, MOV, AVI
- Recommended resolution: 720p or 1080p

## Troubleshooting

### Upload Fails:
1. Check Supabase Storage bucket exists and is public
2. Verify storage policies are set correctly
3. Check file size is under 100MB
4. Ensure user is authenticated

### Videos Not Playing:
1. Verify the video URL is accessible
2. Check the video format is supported by React Native
3. Ensure the storage bucket is set to public

### Storage Space:
- Monitor storage usage in Supabase dashboard
- Consider implementing video compression before upload
- Set up automatic cleanup of old/unused videos

## Future Enhancements

- [ ] Video thumbnail generation from uploaded files
- [ ] Video transcoding for optimal streaming
- [ ] Progress tracking during upload
- [ ] Resume interrupted uploads
- [ ] Video compression before upload
- [ ] Multiple video quality options
- [ ] Video preview before upload
