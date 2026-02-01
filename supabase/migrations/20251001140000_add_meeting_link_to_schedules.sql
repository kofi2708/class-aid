/*
  # Add meeting_link column to class_schedules table
  
  1. Changes
    - Add `meeting_link` column to store Zoom/Google Meet/Teams links
    - Column is optional (can be NULL for in-person classes)
    - Text type to store full URL
  
  2. Purpose
    - Allow admins to add virtual meeting links to class schedules
    - Students can click "Join Class" button to open the meeting
*/

-- Add meeting_link column to class_schedules table
ALTER TABLE class_schedules 
ADD COLUMN IF NOT EXISTS meeting_link text;

-- Add comment to describe the column
COMMENT ON COLUMN class_schedules.meeting_link IS 'Zoom/Google Meet/Teams meeting link for virtual classes';

-- Create index for quick lookup of schedules with meeting links
CREATE INDEX IF NOT EXISTS idx_class_schedules_meeting_link 
ON class_schedules(meeting_link) 
WHERE meeting_link IS NOT NULL;
