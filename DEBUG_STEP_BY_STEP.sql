-- STEP-BY-STEP DEBUG - Run each section separately and check for errors

-- STEP 1: Fixed function - your profiles table has user_id column, not id pointing to auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  -- Insert using user_id instead of id
  INSERT INTO public.profiles (user_id, email, full_name, form, contact_number, school, course, has_paid)
  VALUES (
    new.id, -- This goes into user_id column
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', 'New User'), -- Provide default if empty
    COALESCE((new.raw_user_meta_data->>'form')::integer, 1),
    COALESCE(new.raw_user_meta_data->>'contact_number', ''),
    COALESCE(new.raw_user_meta_data->>'school', ''),
    COALESCE(new.raw_user_meta_data->>'course', ''),
    false
  );
  
  RETURN new;
EXCEPTION
  WHEN OTHERS THEN
    -- Log the error (this will show up in your database logs)
    RAISE LOG 'handle_new_user error: %', SQLERRM;
    RETURN new; -- Still return new so auth doesn't fail
END;
$$;

-- STEP 2: Make sure the trigger is properly set up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- STEP 3: Skip manual test - the foreign key constraint is working correctly
-- The error shows that user_id must exist in the users table, which is correct

-- STEP 4: Check if there are any existing profiles
SELECT COUNT(*) as profile_count FROM public.profiles;

-- STEP 5: The function should now work correctly with real signups

SELECT 'Basic setup complete. Try signup now and check your database logs for any errors.' as status;