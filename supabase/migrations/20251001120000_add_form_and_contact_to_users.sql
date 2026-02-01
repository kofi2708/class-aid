-- Migration: Add form and contact_number columns to users table
-- Description: Add form level (1, 2, or 3) and contact number fields for student registration

-- Add form column (1, 2, or 3)
ALTER TABLE users ADD COLUMN form integer CHECK (form IN (1, 2, 3));

-- Add contact_number column
ALTER TABLE users ADD COLUMN contact_number text;

-- Add comments for documentation
COMMENT ON COLUMN users.form IS 'Student form level: 1, 2, or 3';
COMMENT ON COLUMN users.contact_number IS 'User contact/phone number';