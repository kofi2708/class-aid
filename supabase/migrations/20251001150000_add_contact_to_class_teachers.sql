/*
  # Add contact information to class_teachers table
  
  1. Changes
    - Add `contact_number` column to store teacher's phone number
    - Add `whatsapp_link` column to store WhatsApp chat link
    - Both columns are optional (can be NULL)
  
  2. Purpose
    - Allow teachers to have class-specific contact info
    - Students can see teacher's phone number in Reachout tab
    - Students can click "Chat on WhatsApp" to open WhatsApp directly
*/

-- Add contact_number column to class_teachers table
ALTER TABLE class_teachers 
ADD COLUMN IF NOT EXISTS contact_number text;

-- Add whatsapp_link column to class_teachers table
ALTER TABLE class_teachers 
ADD COLUMN IF NOT EXISTS whatsapp_link text;

-- Add comments to describe the columns
COMMENT ON COLUMN class_teachers.contact_number IS 'Teacher phone number for this class (e.g., +233501234567)';
COMMENT ON COLUMN class_teachers.whatsapp_link IS 'WhatsApp chat link for this teacher (e.g., https://wa.me/233501234567)';

-- Create indexes for quick lookup
CREATE INDEX IF NOT EXISTS idx_class_teachers_contact_number 
ON class_teachers(contact_number) 
WHERE contact_number IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_class_teachers_whatsapp_link 
ON class_teachers(whatsapp_link) 
WHERE whatsapp_link IS NOT NULL;
