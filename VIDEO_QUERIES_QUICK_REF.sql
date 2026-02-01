-- =====================================================
-- QUICK REFERENCE: Common Video Management Queries
-- =====================================================
-- Use these queries in Supabase SQL Editor for quick operations

-- =====================================================
-- ADD NEW VIDEO (Basic Template)
-- =====================================================
INSERT INTO videos (
  title, description, youtube_url, thumbnail_url, duration,
  industrial_application, learning_zone_id, category_id, is_published
) VALUES (
  'Your Video Title',
  'Your video description here',
  'https://www.youtube.com/watch?v=VIDEO_ID',
  'https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg',
  '12:45',
  'Industrial application description',
  (SELECT id FROM learning_zones WHERE name = 'Physics'),
  (SELECT id FROM resource_categories WHERE name = 'Tutorial'),
  true
);

-- =====================================================
-- VIEW ALL VIDEOS (Simple List)
-- =====================================================
SELECT 
  v.title,
  lz.name as subject,
  rc.name as type,
  v.duration,
  v.views,
  v.is_published
FROM videos v
LEFT JOIN learning_zones lz ON v.learning_zone_id = lz.id
LEFT JOIN resource_categories rc ON v.category_id = rc.id
ORDER BY v.published_at DESC;

-- =====================================================
-- VIEW ALL SUBJECTS (Learning Zones)
-- =====================================================
SELECT name, description, icon FROM learning_zones ORDER BY display_order;

-- =====================================================
-- VIEW ALL CONTENT TYPES (Resource Categories)
-- =====================================================
SELECT name, description, color FROM resource_categories;

-- =====================================================
-- UPDATE VIDEO
-- =====================================================
UPDATE videos
SET 
  title = 'New Title',
  description = 'New description',
  industrial_application = 'New application'
WHERE title = 'Old Title';

-- =====================================================
-- UNPUBLISH VIDEO (Hide from homepage)
-- =====================================================
UPDATE videos SET is_published = false WHERE title = 'Video Title';

-- =====================================================
-- PUBLISH VIDEO (Show on homepage)
-- =====================================================
UPDATE videos SET is_published = true WHERE title = 'Video Title';

-- =====================================================
-- DELETE VIDEO
-- =====================================================
DELETE FROM videos WHERE title = 'Video Title to Delete';

-- =====================================================
-- COUNT VIDEOS BY SUBJECT
-- =====================================================
SELECT 
  lz.name as subject,
  COUNT(v.id) as total_videos
FROM learning_zones lz
LEFT JOIN videos v ON v.learning_zone_id = lz.id AND v.is_published = true
GROUP BY lz.name
ORDER BY total_videos DESC;

-- =====================================================
-- TOP 10 MOST VIEWED VIDEOS
-- =====================================================
SELECT title, views, duration
FROM videos
WHERE is_published = true
ORDER BY views DESC
LIMIT 10;

-- =====================================================
-- RECENTLY ADDED VIDEOS (Last 7 days)
-- =====================================================
SELECT title, published_at
FROM videos
WHERE is_published = true
  AND published_at > NOW() - INTERVAL '7 days'
ORDER BY published_at DESC;

-- =====================================================
-- ADD NEW SUBJECT
-- =====================================================
INSERT INTO learning_zones (name, description, icon, display_order)
VALUES ('Subject Name', 'Description', '📚', 10);

-- =====================================================
-- ADD NEW CONTENT TYPE
-- =====================================================
INSERT INTO resource_categories (name, description, color)
VALUES ('Type Name', 'Description', '#007AFF');

-- =====================================================
-- BULK ADD VIDEOS (3 at once example)
-- =====================================================
INSERT INTO videos (
  title, description, youtube_url, thumbnail_url, duration,
  industrial_application, learning_zone_id, category_id, is_published
) VALUES
  (
    'Video 1 Title',
    'Description 1',
    'https://www.youtube.com/watch?v=ID1',
    'https://img.youtube.com/vi/ID1/maxresdefault.jpg',
    '10:30',
    'Application 1',
    (SELECT id FROM learning_zones WHERE name = 'Physics'),
    (SELECT id FROM resource_categories WHERE name = 'Tutorial'),
    true
  ),
  (
    'Video 2 Title',
    'Description 2',
    'https://www.youtube.com/watch?v=ID2',
    'https://img.youtube.com/vi/ID2/maxresdefault.jpg',
    '15:45',
    'Application 2',
    (SELECT id FROM learning_zones WHERE name = 'Chemistry'),
    (SELECT id FROM resource_categories WHERE name = 'Lecture'),
    true
  ),
  (
    'Video 3 Title',
    'Description 3',
    'https://www.youtube.com/watch?v=ID3',
    'https://img.youtube.com/vi/ID3/maxresdefault.jpg',
    '8:20',
    'Application 3',
    (SELECT id FROM learning_zones WHERE name = 'Mathematics'),
    (SELECT id FROM resource_categories WHERE name = 'Quick Tip'),
    true
  );

-- =====================================================
-- SEARCH VIDEOS BY KEYWORD
-- =====================================================
SELECT title, description
FROM videos
WHERE is_published = true
  AND (
    title ILIKE '%keyword%' OR
    description ILIKE '%keyword%' OR
    industrial_application ILIKE '%keyword%'
  )
ORDER BY views DESC;

-- =====================================================
-- UPDATE VIDEO YOUTUBE URL & THUMBNAIL
-- =====================================================
UPDATE videos
SET 
  youtube_url = 'https://www.youtube.com/watch?v=NEW_ID',
  thumbnail_url = 'https://img.youtube.com/vi/NEW_ID/maxresdefault.jpg'
WHERE title = 'Video Title';

-- =====================================================
-- RESET VIEW COUNTS (Use with caution)
-- =====================================================
UPDATE videos SET views = 0 WHERE title = 'Video Title';

-- =====================================================
-- GET VIDEOS BY SPECIFIC SUBJECT
-- =====================================================
SELECT v.title, v.duration, v.views
FROM videos v
JOIN learning_zones lz ON v.learning_zone_id = lz.id
WHERE lz.name = 'Physics' AND v.is_published = true
ORDER BY v.published_at DESC;

-- =====================================================
-- GET VIDEOS BY SPECIFIC TYPE
-- =====================================================
SELECT v.title, v.duration, v.views
FROM videos v
JOIN resource_categories rc ON v.category_id = rc.id
WHERE rc.name = 'Tutorial' AND v.is_published = true
ORDER BY v.published_at DESC;

-- =====================================================
-- DUPLICATE A VIDEO (Create Copy)
-- =====================================================
INSERT INTO videos (
  title, description, youtube_url, thumbnail_url, duration,
  industrial_application, learning_zone_id, category_id, is_published
)
SELECT 
  title || ' (Copy)',
  description,
  youtube_url,
  thumbnail_url,
  duration,
  industrial_application,
  learning_zone_id,
  category_id,
  false -- Set as draft
FROM videos
WHERE title = 'Original Video Title';

-- =====================================================
-- CHANGE VIDEO SUBJECT
-- =====================================================
UPDATE videos
SET learning_zone_id = (SELECT id FROM learning_zones WHERE name = 'New Subject')
WHERE title = 'Video Title';

-- =====================================================
-- CHANGE VIDEO TYPE
-- =====================================================
UPDATE videos
SET category_id = (SELECT id FROM resource_categories WHERE name = 'New Type')
WHERE title = 'Video Title';
