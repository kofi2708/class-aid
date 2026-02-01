-- CeduAid Database Schema
-- Complete database schema for migrating to a new Supabase instance
-- Run this script in your new Supabase database

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Create updated_at trigger function (used by multiple tables)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- CORE TABLES
-- =============================================================================

-- Users table for storing user data and payment status
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  has_paid boolean DEFAULT false,
  payment_confirmed_at timestamptz DEFAULT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Teachers table
CREATE TABLE IF NOT EXISTS teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject text NOT NULL,
  whatsapp_number text NOT NULL,
  avatar_url text DEFAULT '👩‍🏫',
  is_online boolean DEFAULT false,
  description text,
  group_assigned text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- WhatsApp Groups table
CREATE TABLE IF NOT EXISTS whatsapp_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  invite_link text NOT NULL,
  member_count integer DEFAULT 0,
  category text NOT NULL CHECK (category IN ('academic', 'general', 'announcements')),
  icon_emoji text DEFAULT '📚',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Profiles table (user profiles with roles and status)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'parent', 'admin')),
  subject text,
  avatar_url text,
  is_online boolean DEFAULT false,
  last_seen timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Student-Teacher junction table
CREATE TABLE IF NOT EXISTS student_teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  subject text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, teacher_id)
);

-- Student-Groups junction table
CREATE TABLE IF NOT EXISTS student_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  group_id uuid NOT NULL REFERENCES whatsapp_groups(id) ON DELETE CASCADE,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(student_id, group_id)
);

-- Study Reminders table
CREATE TABLE IF NOT EXISTS study_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  subject text NOT NULL,
  time text NOT NULL,
  days text[] NOT NULL DEFAULT '{}',
  description text,
  reminder_type text NOT NULL DEFAULT 'study',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Study Notes table
CREATE TABLE IF NOT EXISTS study_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  subject text,
  is_pinned boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================================================
-- ANALYTICS & GAMIFICATION TABLES
-- =============================================================================

-- User Activity Log table (enhanced with duration_seconds)
CREATE TABLE IF NOT EXISTS user_activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  screen_name text NOT NULL,
  activity_type text NOT NULL,
  duration_seconds integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Class Attendance table
CREATE TABLE IF NOT EXISTS class_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  class_id text NOT NULL,
  joined_at timestamptz DEFAULT now(),
  duration_minutes integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- User Streaks table
CREATE TABLE IF NOT EXISTS user_streaks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  streak_type text NOT NULL,
  current_streak integer DEFAULT 0,
  longest_streak integer DEFAULT 0,
  last_activity_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- User Achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  achievement_type text NOT NULL,
  achievement_name text NOT NULL,
  achievement_description text,
  achievement_icon text,
  points_awarded integer DEFAULT 0,
  earned_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- =============================================================================
-- CONTENT & COMMUNICATION TABLES (Referenced in code)
-- =============================================================================

-- Posts table for announcements/news
CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category text,
  status text DEFAULT 'draft',
  image_url text,
  video_url text,
  priority text DEFAULT 'normal',
  target_audience text[],
  publish_date timestamptz,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Messages table for chat/communication
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  recipient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  message_type text DEFAULT 'text',
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Online Classes table
CREATE TABLE IF NOT EXISTS online_classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  teacher text NOT NULL,
  time text NOT NULL,
  duration text NOT NULL,
  meeting_link text NOT NULL,
  description text,
  color text,
  background_color text,
  day text NOT NULL,
  is_live boolean DEFAULT false,
  students_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Learning Zones table
CREATE TABLE IF NOT EXISTS learning_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  icon text,
  color text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Resource Categories table
CREATE TABLE IF NOT EXISTS resource_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  learning_zone_id uuid REFERENCES learning_zones(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Learning Zone Resources table
CREATE TABLE IF NOT EXISTS learning_zone_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  learning_zone_id uuid REFERENCES learning_zones(id) ON DELETE CASCADE NOT NULL,
  category_id uuid REFERENCES resource_categories(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  content_type text DEFAULT 'video',
  video_url text,
  thumbnail_url text,
  video_duration text,
  video_views text DEFAULT '0',
  difficulty text,
  tags text[],
  is_published boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Competitions table
CREATE TABLE IF NOT EXISTS competitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  start_date timestamptz,
  end_date timestamptz,
  prize_info text,
  rules text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Payment Configuration table
CREATE TABLE IF NOT EXISTS payment_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  momo_number text,
  whatsapp_number text,
  whatsapp_link text,
  is_active boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================================================
-- CONSTRAINTS AND CHECKS
-- =============================================================================

-- Add constraints for study_reminders
ALTER TABLE study_reminders 
ADD CONSTRAINT study_reminders_reminder_type_check 
CHECK (reminder_type IN ('study', 'assignment', 'exam', 'break'));

ALTER TABLE study_reminders 
ADD CONSTRAINT study_reminders_days_not_empty_check 
CHECK (array_length(days, 1) > 0);

-- =============================================================================
-- INDEXES FOR PERFORMANCE
-- =============================================================================

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_has_paid ON users(has_paid);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

-- Profiles table indexes
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_online ON profiles(is_online);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at DESC);

-- Teachers table indexes
CREATE INDEX IF NOT EXISTS idx_teachers_group_assigned ON teachers(group_assigned);
CREATE INDEX IF NOT EXISTS idx_teachers_subject ON teachers(subject);
CREATE INDEX IF NOT EXISTS idx_teachers_is_online ON teachers(is_online);

-- Student relationships indexes
CREATE INDEX IF NOT EXISTS idx_student_teachers_student_id ON student_teachers(student_id);
CREATE INDEX IF NOT EXISTS idx_student_teachers_teacher_id ON student_teachers(teacher_id);
CREATE INDEX IF NOT EXISTS idx_student_groups_student_id ON student_groups(student_id);
CREATE INDEX IF NOT EXISTS idx_student_groups_group_id ON student_groups(group_id);

-- Study reminders indexes
CREATE INDEX IF NOT EXISTS idx_study_reminders_user_id ON study_reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_study_reminders_is_active ON study_reminders(is_active);
CREATE INDEX IF NOT EXISTS idx_study_reminders_created_at ON study_reminders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_study_reminders_reminder_type ON study_reminders(reminder_type);

-- Study notes indexes
CREATE INDEX IF NOT EXISTS idx_study_notes_user_id ON study_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_study_notes_created_at ON study_notes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_study_notes_updated_at ON study_notes(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_study_notes_is_pinned ON study_notes(is_pinned);
CREATE INDEX IF NOT EXISTS idx_study_notes_subject ON study_notes(subject);

-- Analytics indexes
CREATE INDEX IF NOT EXISTS idx_user_activity_log_user_id ON user_activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_created_at ON user_activity_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_class_attendance_user_id ON class_attendance(user_id);
CREATE INDEX IF NOT EXISTS idx_user_streaks_user_id ON user_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE online_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_zone_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_config ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

-- Users policies
CREATE POLICY "Users can read own data"
  ON users FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
  ON users FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Service role can manage all users"
  ON users FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can view profiles"
  ON profiles FOR SELECT TO public
  USING (true);

CREATE POLICY "Service role can manage all profiles"
  ON profiles FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- Teachers policies
CREATE POLICY "Public can view teachers"
  ON teachers FOR SELECT TO public
  USING (true);

CREATE POLICY "Authenticated users can manage teachers"
  ON teachers FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- WhatsApp groups policies
CREATE POLICY "Public can view active groups"
  ON whatsapp_groups FOR SELECT TO public
  USING (is_active = true);

CREATE POLICY "Authenticated users can manage groups"
  ON whatsapp_groups FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Student-Teacher relationship policies
CREATE POLICY "Students can view own teacher relations"
  ON student_teachers FOR SELECT TO authenticated
  USING (student_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  ));

CREATE POLICY "Authenticated users can manage teacher relations"
  ON student_teachers FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Student-Group relationship policies
CREATE POLICY "Students can view own group relations"
  ON student_groups FOR SELECT TO authenticated
  USING (student_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  ));

CREATE POLICY "Authenticated users can manage group relations"
  ON student_groups FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Study reminders policies
CREATE POLICY "Users can view own study reminders"
  ON study_reminders FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own study reminders"
  ON study_reminders FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own study reminders"
  ON study_reminders FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own study reminders"
  ON study_reminders FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Study notes policies
CREATE POLICY "Users can view own notes"
  ON study_notes FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notes"
  ON study_notes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notes"
  ON study_notes FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own notes"
  ON study_notes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Analytics tables policies (users can only access their own data)
CREATE POLICY "Users can view own activity log"
  ON user_activity_log FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own activity log"
  ON user_activity_log FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own class attendance"
  ON class_attendance FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own class attendance"
  ON class_attendance FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own streaks"
  ON user_streaks FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own streaks"
  ON user_streaks FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own achievements"
  ON user_achievements FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON user_achievements FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Content policies (public read, authenticated manage)
CREATE POLICY "Public can view published posts"
  ON posts FOR SELECT TO public
  USING (status = 'published');

CREATE POLICY "Authenticated users can manage posts"
  ON posts FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Public can view active competitions"
  ON competitions FOR SELECT TO public
  USING (is_active = true);

CREATE POLICY "Authenticated users can manage competitions"
  ON competitions FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Messages policies (users can only see their own messages)
CREATE POLICY "Users can view own messages"
  ON messages FOR SELECT TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id);

-- Learning content policies
CREATE POLICY "Public can view active learning zones"
  ON learning_zones FOR SELECT TO public
  USING (is_active = true);

CREATE POLICY "Public can view resource categories"
  ON resource_categories FOR SELECT TO public
  USING (true);

CREATE POLICY "Public can view published resources"
  ON learning_zone_resources FOR SELECT TO public
  USING (is_published = true);

CREATE POLICY "Authenticated users can manage learning content"
  ON learning_zones FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can manage resource categories"
  ON resource_categories FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can manage resources"
  ON learning_zone_resources FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Online classes policies
CREATE POLICY "Public can view online classes"
  ON online_classes FOR SELECT TO public
  USING (true);

CREATE POLICY "Authenticated users can manage online classes"
  ON online_classes FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Payment config policies (admin only)
CREATE POLICY "Service role can manage payment config"
  ON payment_config FOR ALL TO service_role
  USING (true) WITH CHECK (true);

CREATE POLICY "Public can view active payment config"
  ON payment_config FOR SELECT TO public
  USING (is_active = true);

-- =============================================================================
-- TRIGGERS FOR AUTO-UPDATING timestamps
-- =============================================================================

-- Users table trigger
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Profiles table trigger
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Teachers table trigger
CREATE TRIGGER update_teachers_updated_at
  BEFORE UPDATE ON teachers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- WhatsApp groups table trigger
CREATE TRIGGER update_whatsapp_groups_updated_at
  BEFORE UPDATE ON whatsapp_groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Study reminders trigger
CREATE OR REPLACE FUNCTION update_study_reminders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_study_reminders_updated_at
  BEFORE UPDATE ON study_reminders
  FOR EACH ROW
  EXECUTE FUNCTION update_study_reminders_updated_at();

-- Study notes trigger
CREATE OR REPLACE FUNCTION update_study_notes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_study_notes_updated_at
  BEFORE UPDATE ON study_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_study_notes_updated_at();

-- Other tables with updated_at
CREATE TRIGGER update_user_streaks_updated_at
  BEFORE UPDATE ON user_streaks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_online_classes_updated_at
  BEFORE UPDATE ON online_classes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_zones_updated_at
  BEFORE UPDATE ON learning_zones
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_resource_categories_updated_at
  BEFORE UPDATE ON resource_categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_zone_resources_updated_at
  BEFORE UPDATE ON learning_zone_resources
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_competitions_updated_at
  BEFORE UPDATE ON competitions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_config_updated_at
  BEFORE UPDATE ON payment_config
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- FUNCTIONS
-- =============================================================================

-- Function to check user payment status
CREATE OR REPLACE FUNCTION get_user_payment_status(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN (
    SELECT has_paid 
    FROM users 
    WHERE id = user_id
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_user_payment_status(uuid) TO authenticated;

-- Function to automatically create user record when auth user is created
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert into users table
  INSERT INTO public.users (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User')
  );
  
  -- Insert into profiles table
  INSERT INTO public.profiles (user_id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    'student'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-create user record
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- =============================================================================
-- COMPLETION MESSAGE
-- =============================================================================

-- This completes the CeduAid database schema
-- Make sure to update your environment variables to point to the new database:
-- - EXPO_PUBLIC_SUPABASE_URL
-- - EXPO_PUBLIC_SUPABASE_ANON_KEY