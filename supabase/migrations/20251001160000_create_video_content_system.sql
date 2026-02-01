/*
  # Create Video Content System for Homepage

  1. New Tables
    - `learning_zones` - Categories for organizing educational content (e.g., Physics, Chemistry, Math)
    - `resource_categories` - Types of resources (e.g., Tutorial, Lecture, Lab Demo)
    - `videos` - Educational video content for homepage
  
  2. Security
    - Enable RLS on all tables
    - Public read access for students
    - Admin-only write access (managed manually via SQL Editor)
  
  3. Relationships
    - videos -> learning_zones (many-to-one)
    - videos -> resource_categories (many-to-one)
*/

-- learning_zones table already exists, just ensure it has the required structure
-- Add any missing columns if needed
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'learning_zones' AND column_name = 'name') THEN
    ALTER TABLE learning_zones ADD COLUMN name text NOT NULL UNIQUE;
  END IF;
END $$;

-- resource_categories table already exists, just ensure it has the required structure
-- Add any missing columns if needed
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'resource_categories' AND column_name = 'name') THEN
    ALTER TABLE resource_categories ADD COLUMN name text NOT NULL UNIQUE;
  END IF;
END $$;

-- Create videos table (main content)
CREATE TABLE IF NOT EXISTS videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  youtube_url text NOT NULL,
  thumbnail_url text NOT NULL,
  duration text NOT NULL, -- Format: "10:45" or "1:30:20"
  industrial_application text NOT NULL,
  learning_zone_id uuid REFERENCES learning_zones(id) ON DELETE SET NULL,
  category_id uuid REFERENCES resource_categories(id) ON DELETE SET NULL,
  views integer DEFAULT 0,
  is_published boolean DEFAULT true,
  published_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE learning_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- RLS Policies for learning_zones (read-only for all authenticated users)
/*CREATE POLICY "Anyone can view learning zones"
  ON learning_zones
  FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for resource_categories (read-only for all authenticated users)
CREATE POLICY "Anyone can view resource categories"
  ON resource_categories
  FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for videos (read-only for all authenticated users, only published videos)
CREATE POLICY "Anyone can view published videos"
  ON videos
  FOR SELECT
  TO authenticated
  USING (is_published = true);*/

-- Add indexes for better performance
-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_videos_learning_zone ON videos(learning_zone_id);
CREATE INDEX IF NOT EXISTS idx_videos_category ON videos(category_id);
CREATE INDEX IF NOT EXISTS idx_videos_published ON videos(is_published);
CREATE INDEX IF NOT EXISTS idx_videos_published_at ON videos(published_at DESC);

-- Create trigger for videos table only (other tables already have triggers)
-- Use the existing update_updated_at_column function
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_videos_updated_at') THEN
    CREATE TRIGGER update_videos_updated_at 
      BEFORE UPDATE ON videos
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Add unique constraints if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'learning_zones_name_key'
  ) THEN
    ALTER TABLE learning_zones ADD CONSTRAINT learning_zones_name_key UNIQUE (name);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'resource_categories_name_key'
  ) THEN
    ALTER TABLE resource_categories ADD CONSTRAINT resource_categories_name_key UNIQUE (name);
  END IF;
END $$;

-- Insert default learning zones (subjects) - using your existing schema (with color instead of display_order)
INSERT INTO learning_zones (name, description, icon, color) VALUES
  ('Physics', 'Physics concepts and experiments', '⚛️', '#007AFF'),
  ('Chemistry', 'Chemistry tutorials and labs', '🧪', '#34C759'),
  ('Mathematics', 'Math lessons and problem solving', '📐', '#FF9500'),
  ('Biology', 'Biology and life sciences', '🧬', '#AF52DE'),
  ('Engineering', 'Engineering principles and applications', '⚙️', '#FF3B30'),
  ('Computer Science', 'Programming and technology', '💻', '#5856D6'),
  ('General', 'General educational content', '📚', '#00C7BE')
ON CONFLICT (name) DO NOTHING;

-- Add color column to resource_categories if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'resource_categories' AND column_name = 'color'
  ) THEN
    ALTER TABLE resource_categories ADD COLUMN color text DEFAULT '#007AFF';
  END IF;
END $$;

-- Insert default resource categories (content types)
INSERT INTO resource_categories (name, description, color) VALUES
  ('Tutorial', 'Step-by-step instructional videos', '#007AFF'),
  ('Lecture', 'Comprehensive topic lectures', '#34C759'),
  ('Lab Demo', 'Laboratory demonstrations', '#FF9500'),
  ('Quick Tip', 'Short helpful tips and tricks', '#AF52DE'),
  ('Case Study', 'Real-world applications and examples', '#FF3B30'),
  ('Review', 'Topic reviews and summaries', '#5856D6'),
  ('Educational', 'General educational content', '#00C7BE')
ON CONFLICT (name) DO NOTHING;

-- Insert sample video (you can delete this after testing)
INSERT INTO videos (
  title,
  description,
  youtube_url,
  thumbnail_url,
  duration,
  industrial_application,
  learning_zone_id,
  category_id,
  views,
  is_published
)
SELECT
  'Introduction to Physics - Motion and Forces',
  'Learn the fundamentals of motion, velocity, acceleration, and Newton''s laws of motion. Perfect for beginners and students preparing for exams.',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
  '15:30',
  'Used in automotive engineering, aerospace design, and mechanical systems analysis',
  (SELECT id FROM learning_zones WHERE name = 'Physics' LIMIT 1),
  (SELECT id FROM resource_categories WHERE name = 'Tutorial' LIMIT 1),
  0,
  true
WHERE NOT EXISTS (SELECT 1 FROM videos WHERE title = 'Introduction to Physics - Motion and Forces');
