-- ENHANCED FUNCTION WITH DETAILED LOGGING
-- This will help us see exactly what's happening

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  -- Log what we received
  RAISE LOG 'handle_new_user triggered for user: %', new.id;
  RAISE LOG 'User email: %', new.email;
  RAISE LOG 'Raw meta data: %', new.raw_user_meta_data;
  
  -- Try the insert
  INSERT INTO public.profiles (user_id, email, full_name, form, contact_number, school, course, has_paid)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', 'New User'),
    COALESCE((new.raw_user_meta_data->>'form')::integer, 1),
    COALESCE(new.raw_user_meta_data->>'contact_number', ''),
    COALESCE(new.raw_user_meta_data->>'school', ''),
    COALESCE(new.raw_user_meta_data->>'course', ''),
    false
  );
  
  RAISE LOG 'Profile created successfully for user: %', new.id;
  RETURN new;
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'handle_new_user error for user %: %', new.id, SQLERRM;
    RETURN new;
END;
$$;

-- Make sure trigger is set up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

SELECT 'Enhanced logging function created. Check your Supabase logs after signup.' as status;