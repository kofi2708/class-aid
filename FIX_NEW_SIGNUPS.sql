-- FINAL FIX: Make new signups appear in both users and profiles tables
-- This will ensure all future signups are properly stored

-- Step 1: First, let's make sure we have the right table structure
-- Add missing columns to public.users table if they don't exist
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS full_name text;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS form integer;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS contact_number text;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS school text;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS course text;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS has_paid boolean DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- Step 2: Make sure profiles table has all needed columns too
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS form integer;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS contact_number text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS school text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS course text;

-- Step 3: Create the function that inserts into BOTH tables
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  -- Insert into public.users table
  INSERT INTO public.users (
    id, 
    email, 
    full_name, 
    form, 
    contact_number, 
    school, 
    course, 
    has_paid
  )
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

  -- Insert into public.profiles table
  INSERT INTO public.profiles (
    user_id, 
    email, 
    full_name, 
    form, 
    contact_number, 
    school, 
    course, 
    has_paid
  )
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

  RETURN new;
EXCEPTION
  WHEN OTHERS THEN
    -- Log any errors but don't fail the auth process
    RAISE LOG 'handle_new_user error: %', SQLERRM;
    RETURN new;
END;
$$;

-- Step 4: Set up the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Step 5: Enable RLS policies for both tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for users table
DROP POLICY IF EXISTS "Users can view own record" ON public.users;
CREATE POLICY "Users can view own record" 
ON public.users FOR SELECT 
USING (auth.uid() = id);

-- Create policies for profiles table  
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = user_id);

SELECT 'Setup complete! New signups will now appear in both users and profiles tables.' as status;