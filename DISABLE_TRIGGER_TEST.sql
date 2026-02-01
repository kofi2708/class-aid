-- DISABLE TRIGGER TEST - Run this to test signup without trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

SELECT 'Trigger disabled. Try signup now - it should work without errors.' as status;

-- After signup works, you can manually create the profile:
-- (Replace 'USER_ID_HERE' with actual user ID from auth.users)
/*
INSERT INTO public.users (id, email, full_name) 
VALUES ('USER_ID_HERE', 'user@email.com', 'User Name');

INSERT INTO public.profiles (user_id, email, full_name) 
VALUES ('USER_ID_HERE', 'user@email.com', 'User Name');
*/