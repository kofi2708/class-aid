-- Migration: Update handle_new_user function to include form and contact_number
-- Description: Update the user creation trigger to extract form and contact_number from auth metadata

-- Update function to handle new fields
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, form, contact_number)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    CASE 
      WHEN NEW.raw_user_meta_data->>'form' IS NOT NULL 
      THEN (NEW.raw_user_meta_data->>'form')::integer 
      ELSE NULL 
    END,
    NEW.raw_user_meta_data->>'contact_number'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;