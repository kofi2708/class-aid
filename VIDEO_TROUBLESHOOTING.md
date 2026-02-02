# Video Playback Troubleshooting Guide

## ⚡ QUICK FIX for iPhone Camera Videos

**Why videos might not play:** iPhones record in HEVC (H.265) format by default, which some players don't support.

### Fix iPhone Camera Settings (Do This First!)

1. Open **Settings** on iPhone
2. Go to **Camera** → **Formats**
3. Select **Most Compatible** (not "High Efficiency")

✅ All future videos will be in H.264 format which plays everywhere!

---

## Quick Fix Steps

### Step 1: Check Your Storage Buckets
Run this in Supabase SQL Editor:
```sql
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE name LIKE '%question%' OR id LIKE '%question%';
```

**You should see only ONE bucket called `question-videos` with `public: true`**

If you see multiple buckets, delete the broken one:
```sql
-- First delete its files
DELETE FROM storage.objects WHERE bucket_id = 'BROKEN_BUCKET_ID';
-- Then delete the bucket
DELETE FROM storage.buckets WHERE id = 'BROKEN_BUCKET_ID';
```

---

### Step 2: Verify Bucket is Public
Go to **Supabase Dashboard → Storage → question-videos**

Click the **⚙️ Settings** icon and ensure:
- ✅ **Public bucket** is ENABLED

---

### Step 3: Test with an MP4 File

MOV files can have compatibility issues. Test with an MP4:

1. Find an MP4 video on your phone (not a MOV file)
2. Upload it through the app
3. Check if it plays

**To find MP4 files:**
- Use screen recordings (they're usually MP4)
- Download a sample from the internet
- Convert your MOV to MP4 using an online tool

---

### Step 4: Check Console Logs

When you upload a video, the app now logs detailed info.

Look for these messages in the console:
```
📹 Selected video: { uri, type, duration, fileSize }
Starting video upload for question: xxx
Blob size: xxx bytes
Upload successful: { path }
Public URL: https://...
Verify response status: 200
```

If blob size is 0 or verify status is not 200, there's an upload issue.

---

### Step 5: Manual Upload Test

1. Go to **Supabase Dashboard → Storage → question-videos**
2. Create a folder with any name
3. Upload a small MP4 file (under 5MB)
4. Click on the uploaded file
5. Try to **preview** it in the browser

**If it plays**: The bucket is working, issue is with the app upload  
**If it doesn't play**: The bucket configuration is broken

---

### Step 6: Recreate the Bucket (Last Resort)

If nothing works, recreate the bucket:

1. Go to **Supabase Dashboard → Storage**
2. Delete the `question-videos` bucket (or rename it)
3. Create a new bucket:
   - Name: `question-videos`
   - ✅ Public bucket: **YES**
4. Test uploading again

---

## Common Issues

### Issue: Video downloads instead of playing
**Cause**: Wrong content-type header  
**Fix**: The code now sets proper content-type for MOV files

### Issue: "Object not found" or 404 error
**Cause**: File didn't upload successfully or wrong bucket  
**Fix**: Check console logs, verify bucket exists

### Issue: Video plays on colleague's account but not yours
**Cause**: Likely uploading to different buckets  
**Fix**: Check which bucket has the working files, ensure same bucket is used

### Issue: MOV file is "incompatible" when downloaded
**Cause**: iPhone MOV format with HEVC codec may not play everywhere  
**Fix**: Use MP4 format or enable video conversion settings on iPhone

---

## Recommended: Use MP4 Format

For best compatibility:
1. Go to **iPhone Settings → Camera → Formats**
2. Select **Most Compatible** (uses H.264 instead of HEVC)
3. Record/select videos now will be more compatible

Or use an MP4 converter app before uploading.
