-- Remove admin approval fields and simplify to manual class assignment
-- This migration simplifies the admin system to manual database management

-- Remove admin-specific columns from users table (if they exist)
ALTER TABLE users DROP COLUMN IF EXISTS admin_approved;
ALTER TABLE users DROP COLUMN IF EXISTS pending_approval;

-- Ensure we have the basic structure for manual class assignment
-- The form and contact_number columns should already exist from previous migrations

-- Update the handle_new_user function to remove admin approval logic
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, form, contact_number, has_paid)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    COALESCE(new.raw_user_meta_data->>'form', 1)::integer,
    COALESCE(new.raw_user_meta_data->>'contact_number', ''),
    false -- Default has_paid to false, admin will update manually
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure the trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();