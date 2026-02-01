/*
  # Add Session Management for Single-Device Login

  1. New Table
    - `user_sessions` - Tracks active user sessions and devices
  
  2. Features
    - One active session per user
    - Device information tracking
    - Automatic session cleanup
    - Last activity tracking
  
  3. Security
    - Enable RLS
    - Users can only manage their own sessions
*/

-- Create user_sessions table
CREATE TABLE IF NOT EXISTS user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id text NOT NULL UNIQUE, -- Unique identifier for the device
  device_name text, -- e.g., "iPhone 13", "Samsung Galaxy S21"
  device_platform text, -- 'ios' or 'android'
  session_token text NOT NULL,
  ip_address text,
  last_activity timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  
  -- Ensure only one active session per user
  CONSTRAINT one_session_per_user UNIQUE (user_id)
);

-- Enable RLS
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- Users can view their own session
CREATE POLICY "Users can view own session"
  ON user_sessions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own session
CREATE POLICY "Users can create own session"
  ON user_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own session
CREATE POLICY "Users can update own session"
  ON user_sessions
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own session
CREATE POLICY "Users can delete own session"
  ON user_sessions
  FOR DELETE
  USING (auth.uid() = user_id);

-- Add indexes for faster queries
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_device_id ON user_sessions(device_id);
CREATE INDEX idx_user_sessions_last_activity ON user_sessions(last_activity);

-- Function to clean up old sessions (inactive for more than 7 days)
CREATE OR REPLACE FUNCTION cleanup_inactive_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM user_sessions
  WHERE last_activity < now() - INTERVAL '7 days';
END;
$$;

-- Create a trigger to update last_activity on session updates
CREATE OR REPLACE FUNCTION update_session_activity()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.last_activity = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_user_sessions_activity
  BEFORE UPDATE ON user_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_session_activity();

COMMENT ON TABLE user_sessions IS 'Tracks active user sessions to enforce single-device login policy';
