# 📹 How to Post Videos to Your Homepage - Complete Guide

## ⚠️ IMPORTANT NOTE
**Your homepage already works perfectly as-is!** It shows demo videos with YouTube links and thumbnails. When students tap a video, it opens in YouTube.

**This guide is OPTIONAL** - only use it if you want to manage videos through a database instead of hardcoding them. If your current homepage works for you, you don't need to implement this system.

## Overview
This guide shows you how to add educational videos to your homepage using the Supabase SQL Editor (OPTIONAL enhancement).

---

## 🎯 Quick Start (3 Steps)

### Step 1: Run the Migration
1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Click **New Query**
4. Copy and paste the entire content from:
   ```
   supabase/migrations/20251001160000_create_video_content_system.sql
   ```
5. Click **Run** (or press Cmd+Enter)
6. You should see: ✅ "Success. No rows returned"

### Step 2: Prepare Your Video Information
Before adding videos, gather:
- ✅ YouTube video URL (e.g., `https://www.youtube.com/watch?v=ABC123`)
- ✅ Video title
- ✅ Description (what students will learn)
- ✅ Duration (e.g., "10:45" or "1:30:20")
- ✅ Industrial application (real-world use case)
- ✅ Subject category (Physics, Chemistry, Math, etc.)
- ✅ Content type (Tutorial, Lecture, Lab Demo, etc.)

**Pro Tip:** YouTube automatically generates thumbnails. The URL format is:
```
https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg
```
For video `https://www.youtube.com/watch?v=ABC123`, use:
```
https://img.youtube.com/vi/ABC123/maxresdefault.jpg
```

### Step 3: Add Your First Video
1. Go to Supabase **SQL Editor**
2. Click **New Query**
3. Copy the template below and fill in your video details:

```sql
-- Add a new video to homepage
INSERT INTO videos (
  title,
  description,
  youtube_url,
  thumbnail_url,
  duration,
  industrial_application,
  learning_zone_id,
  category_id,
  is_published
) VALUES (
  'YOUR VIDEO TITLE HERE',
  'YOUR DESCRIPTION - what will students learn from this video?',
  'https://www.youtube.com/watch?v=YOUR_VIDEO_ID',
  'https://img.youtube.com/vi/YOUR_VIDEO_ID/maxresdefault.jpg',
  '12:45',
  'Real-world application example (e.g., Used in construction, aerospace, medical devices)',
  (SELECT id FROM learning_zones WHERE name = 'Physics'), -- Change 'Physics' to your subject
  (SELECT id FROM resource_categories WHERE name = 'Tutorial'), -- Change 'Tutorial' to your type
  true -- true = published, false = draft
);
```

4. **Customize the values:**
   - Replace `YOUR VIDEO TITLE HERE`
   - Replace `YOUR DESCRIPTION`
   - Replace `YOUR_VIDEO_ID` (appears twice - in youtube_url and thumbnail_url)
   - Update duration format `MM:SS` or `HH:MM:SS`
   - Update industrial application
   - Change `'Physics'` to match your subject
   - Change `'Tutorial'` to match your content type

5. Click **Run**
6. Refresh your app homepage - your video should appear! 🎉

---

## 📋 Available Categories

### 📚 Learning Zones (Subjects)
Use these exact names in your queries:
- `'Physics'` - Physics concepts and experiments ⚛️
- `'Chemistry'` - Chemistry tutorials and labs 🧪
- `'Mathematics'` - Math lessons and problem solving 📐
- `'Biology'` - Biology and life sciences 🧬
- `'Engineering'` - Engineering principles and applications ⚙️
- `'Computer Science'` - Programming and technology 💻
- `'General'` - General educational content 📚

### 🎨 Resource Categories (Content Types)
Use these exact names in your queries:
- `'Tutorial'` - Step-by-step instructional videos (Blue)
- `'Lecture'` - Comprehensive topic lectures (Green)
- `'Lab Demo'` - Laboratory demonstrations (Orange)
- `'Quick Tip'` - Short helpful tips and tricks (Purple)
- `'Case Study'` - Real-world applications and examples (Red)
- `'Review'` - Topic reviews and summaries (Indigo)
- `'Educational'` - General educational content (Teal)

---

## 🎬 Real Example: Adding a Chemistry Video

```sql
-- Example: Adding a Chemistry lab demonstration
INSERT INTO videos (
  title,
  description,
  youtube_url,
  thumbnail_url,
  duration,
  industrial_application,
  learning_zone_id,
  category_id,
  is_published
) VALUES (
  'Chemical Reactions: Acids and Bases Lab',
  'Learn about pH levels, indicators, and neutralization reactions through hands-on experiments. Includes safety procedures and industrial applications.',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
  '22:15',
  'Used in water treatment plants, pharmaceutical manufacturing, and food processing quality control',
  (SELECT id FROM learning_zones WHERE name = 'Chemistry'),
  (SELECT id FROM resource_categories WHERE name = 'Lab Demo'),
  true
);
```

---

## 🚀 Bulk Upload (Multiple Videos at Once)

Want to add many videos quickly? Use this template:

```sql
-- Add multiple videos in one go
INSERT INTO videos (
  title, description, youtube_url, thumbnail_url, duration,
  industrial_application, learning_zone_id, category_id, is_published
) VALUES
  -- Video 1
  (
    'Video Title 1',
    'Description 1',
    'https://www.youtube.com/watch?v=VIDEO_ID_1',
    'https://img.youtube.com/vi/VIDEO_ID_1/maxresdefault.jpg',
    '10:30',
    'Industrial application 1',
    (SELECT id FROM learning_zones WHERE name = 'Physics'),
    (SELECT id FROM resource_categories WHERE name = 'Tutorial'),
    true
  ),
  -- Video 2
  (
    'Video Title 2',
    'Description 2',
    'https://www.youtube.com/watch?v=VIDEO_ID_2',
    'https://img.youtube.com/vi/VIDEO_ID_2/maxresdefault.jpg',
    '15:45',
    'Industrial application 2',
    (SELECT id FROM learning_zones WHERE name = 'Chemistry'),
    (SELECT id FROM resource_categories WHERE name = 'Lecture'),
    true
  ),
  -- Video 3
  (
    'Video Title 3',
    'Description 3',
    'https://www.youtube.com/watch?v=VIDEO_ID_3',
    'https://img.youtube.com/vi/VIDEO_ID_3/maxresdefault.jpg',
    '8:20',
    'Industrial application 3',
    (SELECT id FROM learning_zones WHERE name = 'Mathematics'),
    (SELECT id FROM resource_categories WHERE name = 'Quick Tip'),
    true
  );
```

---

## 🛠️ Advanced Operations

### Add a New Subject Category
```sql
INSERT INTO learning_zones (name, description, icon, display_order)
VALUES ('Environmental Science', 'Environmental studies and sustainability', '🌍', 7);
```

### Add a New Content Type
```sql
INSERT INTO resource_categories (name, description, color)
VALUES ('Workshop', 'Hands-on workshop sessions', '#FF2D55');
```

### Update Video Views Count
```sql
UPDATE videos
SET views = views + 1
WHERE id = 'VIDEO_UUID_HERE';
```

### Unpublish a Video (Hide from Homepage)
```sql
UPDATE videos
SET is_published = false
WHERE title = 'Video Title to Hide';
```

### Re-publish a Hidden Video
```sql
UPDATE videos
SET is_published = true
WHERE title = 'Video Title to Show Again';
```

### Delete a Video
```sql
DELETE FROM videos
WHERE title = 'Video Title to Delete';
```

### Update Video Information
```sql
UPDATE videos
SET 
  title = 'New Title',
  description = 'Updated description',
  youtube_url = 'https://www.youtube.com/watch?v=NEW_VIDEO_ID',
  thumbnail_url = 'https://img.youtube.com/vi/NEW_VIDEO_ID/maxresdefault.jpg',
  duration = '25:30',
  industrial_application = 'Updated application info',
  learning_zone_id = (SELECT id FROM learning_zones WHERE name = 'Engineering'),
  category_id = (SELECT id FROM resource_categories WHERE name = 'Case Study')
WHERE title = 'Old Video Title';
```

---

## 📊 Useful Queries

### View All Published Videos
```sql
SELECT 
  v.title,
  v.duration,
  v.views,
  lz.name as subject,
  rc.name as category,
  v.published_at
FROM videos v
LEFT JOIN learning_zones lz ON v.learning_zone_id = lz.id
LEFT JOIN resource_categories rc ON v.category_id = rc.id
WHERE v.is_published = true
ORDER BY v.published_at DESC;
```

### Count Videos by Subject
```sql
SELECT 
  lz.name as subject,
  COUNT(v.id) as total_videos
FROM learning_zones lz
LEFT JOIN videos v ON v.learning_zone_id = lz.id
GROUP BY lz.name
ORDER BY total_videos DESC;
```

### Find Most Viewed Videos
```sql
SELECT title, views, duration
FROM videos
WHERE is_published = true
ORDER BY views DESC
LIMIT 10;
```

### View All Draft Videos (Unpublished)
```sql
SELECT title, created_at
FROM videos
WHERE is_published = false
ORDER BY created_at DESC;
```

---

## 🔍 Troubleshooting

### Video Not Showing on Homepage?
1. **Check if published:**
   ```sql
   SELECT title, is_published FROM videos WHERE title LIKE '%YOUR_TITLE%';
   ```
   If `is_published` is `false`, update it to `true`

2. **Verify the video exists:**
   ```sql
   SELECT COUNT(*) FROM videos WHERE is_published = true;
   ```

3. **Check your YouTube URL format:**
   - ✅ Correct: `https://www.youtube.com/watch?v=ABC123`
   - ❌ Wrong: `https://youtu.be/ABC123` (still works but not preferred)
   - ❌ Wrong: `youtube.com/watch?v=ABC123` (missing https://)

4. **Refresh the app:** Pull down on the homepage to refresh

### Thumbnail Not Loading?
Use YouTube's auto-generated thumbnail URL:
```
https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg
```

Replace `VIDEO_ID` with the actual ID from your YouTube URL.

### Wrong Subject/Category?
Update the video:
```sql
UPDATE videos
SET 
  learning_zone_id = (SELECT id FROM learning_zones WHERE name = 'Correct Subject'),
  category_id = (SELECT id FROM resource_categories WHERE name = 'Correct Type')
WHERE title = 'Your Video Title';
```

---

## 📱 How It Looks on Homepage

Students will see:
- 🎬 Video thumbnail with play button overlay
- 📝 Video title (2 lines max)
- 🏷️ Subject badge (colored)
- 🏭 Industrial application
- 📄 Description preview (2 lines max)
- 👁️ View count
- ⏱️ Duration

When they tap a video:
- Opens in YouTube app (or browser if app not installed)
- View count automatically increments
- Activity tracked in analytics

---

## ✅ Checklist for Each Video Upload

Before running your SQL:
- [ ] YouTube URL is correct and accessible
- [ ] Thumbnail URL uses correct video ID
- [ ] Duration format is correct (`MM:SS` or `HH:MM:SS`)
- [ ] Subject name matches exactly (case-sensitive)
- [ ] Category name matches exactly (case-sensitive)
- [ ] Industrial application describes real-world use
- [ ] Description is clear and informative
- [ ] `is_published` is set to `true`

---

## 💡 Best Practices

1. **Video Quality:** Use high-quality educational videos relevant to your curriculum
2. **Descriptions:** Write clear, concise descriptions (students read these!)
3. **Industrial Applications:** Always include real-world examples (helps with engagement)
4. **Organize by Subject:** Group related videos in the same subject
5. **Duration:** Keep videos under 20 minutes for better engagement
6. **Regular Updates:** Add new content weekly to keep students engaged
7. **Test First:** Add one video, verify it shows up, then bulk upload
8. **Backup:** Keep a spreadsheet of all videos you've added

---

## 🎓 Content Strategy Tips

### For Students:
- Mix short "Quick Tip" videos with longer "Lecture" content
- Add "Review" videos before exam periods
- Include "Lab Demo" videos for practical subjects
- Add "Case Study" videos to show real-world applications

### For Teachers:
- Create playlists by topic (use consistent titles/subjects)
- Add prerequisite videos before advanced topics
- Include problem-solving videos for difficult concepts
- Link to official curriculum resources

---

## 📞 Need Help?

If you encounter issues:
1. Check the SQL error message in Supabase
2. Verify all required fields are filled
3. Make sure subject/category names are spelled correctly
4. Check that video IDs are correct in both YouTube URL and thumbnail URL

---

**Remember:** All content management is done through Supabase SQL Editor. There's no admin panel in the app - this keeps things simple and secure!

Happy content posting! 🎉
