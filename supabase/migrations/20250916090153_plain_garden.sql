/*
  # Create study_reminders table

  1. New Tables
    - `study_reminders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `title` (text, required)
      - `subject` (text, required)
      - `time` (text, required - stores time as string like "16:00" or "9:30 AM")
      - `days` (text array, required - stores days of week like ['monday', 'tuesday'])
      - `description` (text, optional)
      - `reminder_type` (text, required - enum: 'study', 'assignment', 'exam', 'break')
      - `is_active` (boolean, default true)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `study_reminders` table
    - Add policies for authenticated users to manage their own reminders
    - Users can only access reminders where user_id matches their auth.uid()

  3. Indexes
    - Index on user_id for fast user-specific queries
    - Index on is_active for filtering active reminders
    - Index on created_at for ordering
</*/

-- Create the study_reminders table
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

-- Add constraints for reminder_type
ALTER TABLE study_reminders 
ADD CONSTRAINT study_reminders_reminder_type_check 
CHECK (reminder_type IN ('study', 'assignment', 'exam', 'break'));

-- Add constraint to ensure days array is not empty
ALTER TABLE study_reminders 
ADD CONSTRAINT study_reminders_days_not_empty_check 
CHECK (array_length(days, 1) > 0);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_study_reminders_user_id ON study_reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_study_reminders_is_active ON study_reminders(is_active);
CREATE INDEX IF NOT EXISTS idx_study_reminders_created_at ON study_reminders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_study_reminders_reminder_type ON study_reminders(reminder_type);

-- Enable Row Level Security
ALTER TABLE study_reminders ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
CREATE POLICY "Users can view own study reminders"
  ON study_reminders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own study reminders"
  ON study_reminders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own study reminders"
  ON study_reminders
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own study reminders"
  ON study_reminders
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create trigger function for updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_study_reminders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_study_reminders_updated_at
  BEFORE UPDATE ON study_reminders
  FOR EACH ROW
  EXECUTE FUNCTION update_study_reminders_updated_at();