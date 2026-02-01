/*
  # Add duration_seconds column to user_activity_log table

  1. Changes
    - Add `duration_seconds` column to `user_activity_log` table
    - Set default value to 0
    - Allow tracking of time spent on activities

  2. Security
    - No changes to existing RLS policies
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_activity_log' AND column_name = 'duration_seconds'
  ) THEN
    ALTER TABLE user_activity_log ADD COLUMN duration_seconds integer DEFAULT 0;
  END IF;
END $$;