-- ========================================
-- QUICK START: Assign Your First User
-- ========================================
-- Copy this template and fill in the details

-- STEP 1: See who needs assignment
SELECT 
    '👤 User waiting for class assignment:' as info,
    user_id,
    email,
    full_name,
    form,
    contact_number,
    school,
    course
FROM public.profiles 
WHERE class_id IS NULL
ORDER BY created_at DESC
LIMIT 5;

-- STEP 2: Get available classes
SELECT 
    '🏫 Available classes:' as info,
    id as class_id,
    name
FROM public.classes
WHERE is_active = true
ORDER BY name;

-- STEP 3: ASSIGN USER TO CLASS
-- Replace the user_id below with the actual user_id from Step 1
-- The class will be automatically matched based on their form level

UPDATE public.profiles 
SET 
    has_paid = true,
    class_id = (
        SELECT id FROM classes 
        WHERE name = CASE 
            WHEN (SELECT form FROM profiles WHERE user_id = 'REPLACE-WITH-USER-ID') = 1 THEN 'Form 1'
            WHEN (SELECT form FROM profiles WHERE user_id = 'REPLACE-WITH-USER-ID') = 2 THEN 'Form 2'
            WHEN (SELECT form FROM profiles WHERE user_id = 'REPLACE-WITH-USER-ID') = 3 THEN 'Form 3'
            ELSE 'Form 1'
        END
    )
WHERE user_id = 'REPLACE-WITH-USER-ID';

-- STEP 4: Verify it worked
SELECT 
    '✅ Assignment successful!' as status,
    p.user_id,
    p.email,
    p.full_name,
    p.form,
    c.name as assigned_class,
    p.has_paid
FROM public.profiles p
LEFT JOIN public.classes c ON p.class_id = c.id
WHERE p.user_id = 'REPLACE-WITH-USER-ID';

-- ========================================
-- ALTERNATIVE: Manual Assignment by Form
-- ========================================

-- If user is Form 1 student:
-- UPDATE public.profiles 
-- SET has_paid = true, class_id = (SELECT id FROM classes WHERE name = 'Form 1')
-- WHERE user_id = 'USER-ID-HERE';

-- If user is Form 2 student:
-- UPDATE public.profiles 
-- SET has_paid = true, class_id = (SELECT id FROM classes WHERE name = 'Form 2')
-- WHERE user_id = 'USER-ID-HERE';

-- If user is Form 3 student:
-- UPDATE public.profiles 
-- SET has_paid = true, class_id = (SELECT id FROM classes WHERE name = 'Form 3')
-- WHERE user_id = 'USER-ID-HERE';