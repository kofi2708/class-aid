-- =====================================================
-- SAMPLE PAST QUESTIONS DATA
-- Run this in Supabase SQL Editor after running the migration
-- This populates example questions for testing
-- =====================================================

-- First, make the old columns nullable if they exist
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'year'
  ) THEN
    ALTER TABLE past_questions ALTER COLUMN year DROP NOT NULL;
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'question_number'
  ) THEN
    ALTER TABLE past_questions ALTER COLUMN question_number DROP NOT NULL;
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'solution_steps'
  ) THEN
    ALTER TABLE past_questions ALTER COLUMN solution_steps DROP NOT NULL;
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'final_answer'
  ) THEN
    ALTER TABLE past_questions ALTER COLUMN final_answer DROP NOT NULL;
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'explanation'
  ) THEN
    ALTER TABLE past_questions ALTER COLUMN explanation DROP NOT NULL;
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' AND column_name = 'difficulty'
  ) THEN
    ALTER TABLE past_questions ALTER COLUMN difficulty DROP NOT NULL;
  END IF;
END $$;

-- Fix the foreign key to reference syllabus_topics instead of past_question_topics
-- Drop ALL foreign key constraints on topic_id column
ALTER TABLE past_questions DROP CONSTRAINT IF EXISTS past_questions_topic_id_fkey;
ALTER TABLE past_questions DROP CONSTRAINT IF EXISTS fk_past_questions_topic;
ALTER TABLE past_questions DROP CONSTRAINT IF EXISTS past_questions_topic_id_fkey1;

-- Drop any constraint that references past_question_topics
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN (
    SELECT con.conname
    FROM pg_catalog.pg_constraint con
    INNER JOIN pg_catalog.pg_class rel ON rel.oid = con.conrelid
    INNER JOIN pg_catalog.pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE rel.relname = 'past_questions'
    AND con.contype = 'f'
    AND con.conname LIKE '%topic%'
  ) LOOP
    EXECUTE 'ALTER TABLE past_questions DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
    RAISE NOTICE 'Dropped constraint: %', r.conname;
  END LOOP;
END $$;

-- Convert topic_id from text to uuid if needed
DO $$
BEGIN
  -- Check if topic_id is text type and convert to uuid
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'past_questions' 
    AND column_name = 'topic_id' 
    AND data_type = 'text'
  ) THEN
    -- First drop NOT NULL constraint
    ALTER TABLE past_questions ALTER COLUMN topic_id DROP NOT NULL;
    -- Delete old questions with invalid topic_id (they won't work with new schema)
    DELETE FROM past_questions WHERE topic_id IS NOT NULL;
    -- Then alter the column type
    ALTER TABLE past_questions ALTER COLUMN topic_id TYPE uuid USING NULL;
    RAISE NOTICE 'Converted topic_id from text to uuid';
  END IF;
  
  -- Also delete any existing questions that have NULL topic_id (old data)
  DELETE FROM past_questions WHERE topic_id IS NULL;
  RAISE NOTICE 'Cleaned up old questions';
END $$;

-- Now add the correct constraint referencing syllabus_topics
ALTER TABLE past_questions 
  ADD CONSTRAINT past_questions_topic_id_fkey 
  FOREIGN KEY (topic_id) REFERENCES syllabus_topics(id) ON DELETE CASCADE;

-- Now insert sample data
DO $$
DECLARE
  topic1_id uuid;
  topic2_id uuid;
  topic3_id uuid;
  topic4_id uuid;
  subject_slug_val text := 'core-mathematics'; -- Change this to your subject
  q1_id text;
  q2_id text;
  q3_id text;
  q4_id text;
  q5_id text;
  q6_id text;
BEGIN
  -- Get first 4 topic IDs for this subject
  SELECT id INTO topic1_id FROM syllabus_topics 
  WHERE term_id IN (SELECT id FROM syllabus_terms WHERE year_id IN 
    (SELECT id FROM syllabus_years WHERE subject_slug = subject_slug_val))
  ORDER BY display_order LIMIT 1 OFFSET 0;
  
  SELECT id INTO topic2_id FROM syllabus_topics 
  WHERE term_id IN (SELECT id FROM syllabus_terms WHERE year_id IN 
    (SELECT id FROM syllabus_years WHERE subject_slug = subject_slug_val))
  ORDER BY display_order LIMIT 1 OFFSET 1;
  
  SELECT id INTO topic3_id FROM syllabus_topics 
  WHERE term_id IN (SELECT id FROM syllabus_terms WHERE year_id IN 
    (SELECT id FROM syllabus_years WHERE subject_slug = subject_slug_val))
  ORDER BY display_order LIMIT 1 OFFSET 2;
  
  SELECT id INTO topic4_id FROM syllabus_topics 
  WHERE term_id IN (SELECT id FROM syllabus_terms WHERE year_id IN 
    (SELECT id FROM syllabus_years WHERE subject_slug = subject_slug_val))
  ORDER BY display_order LIMIT 1 OFFSET 3;

  -- Generate question IDs
  q1_id := gen_random_uuid()::text;
  q2_id := gen_random_uuid()::text;
  q3_id := gen_random_uuid()::text;
  q4_id := gen_random_uuid()::text;
  q5_id := gen_random_uuid()::text;
  q6_id := gen_random_uuid()::text;

  -- =====================================================
  -- QUESTION 1: Objective Question (Topic 1)
  -- =====================================================
  INSERT INTO past_questions (id, subject_slug, topic_id, question_type, question_text, exam_year, marks, difficulty_level, display_order, is_published)
  VALUES (
    q1_id,
    subject_slug_val,
    topic1_id,
    'objective',
    'Simplify: 3x² + 5x² - 2x + 7x - 4',
    2023,
    2,
    'easy',
    1,
    true
  );

  -- Options for Q1
  INSERT INTO past_question_options (question_id, option_letter, option_text, is_correct, display_order) VALUES
  (q1_id, 'A', '8x² + 5x - 4', true, 1),
  (q1_id, 'B', '8x² - 5x - 4', false, 2),
  (q1_id, 'C', '8x² + 5x + 4', false, 3),
  (q1_id, 'D', '15x² - 4', false, 4);

  -- Answer for Q1
  INSERT INTO past_question_answers (question_id, answer_text, explanation, steps, display_order) VALUES
  (q1_id, 
   'The answer is A: 8x² + 5x - 4',
   'When simplifying algebraic expressions, we combine like terms. Like terms have the same variable raised to the same power.',
   'Step 1: Group like terms together
Step 2: Combine x² terms: 3x² + 5x² = 8x²
Step 3: Combine x terms: -2x + 7x = 5x
Step 4: Keep constant: -4
Step 5: Final answer: 8x² + 5x - 4',
   1);

  -- =====================================================
  -- QUESTION 2: Objective Question (Topic 1)
  -- =====================================================
  INSERT INTO past_questions (id, subject_slug, topic_id, question_type, question_text, exam_year, marks, difficulty_level, display_order, is_published)
  VALUES (
    q2_id,
    subject_slug_val,
    topic1_id,
    'objective',
    'If x = 3 and y = -2, find the value of 2x² - 3xy + y²',
    2022,
    3,
    'medium',
    2,
    true
  );

  -- Options for Q2
  INSERT INTO past_question_options (question_id, option_letter, option_text, is_correct, display_order) VALUES
  (q2_id, 'A', '36', false, 1),
  (q2_id, 'B', '40', true, 2),
  (q2_id, 'C', '22', false, 3),
  (q2_id, 'D', '28', false, 4);

  -- Answer for Q2
  INSERT INTO past_question_answers (question_id, answer_text, explanation, steps, display_order) VALUES
  (q2_id,
   'The answer is B: 40',
   'Substitute the given values into the expression and evaluate step by step, following the order of operations (PEMDAS/BODMAS).',
   'Step 1: Substitute x = 3 and y = -2
Step 2: 2x² = 2(3)² = 2(9) = 18
Step 3: -3xy = -3(3)(-2) = -3(-6) = 18
Step 4: y² = (-2)² = 4
Step 5: Add all parts: 18 + 18 + 4 = 40',
   1);

  -- =====================================================
  -- QUESTION 3: Essay Question (Topic 2)
  -- =====================================================
  INSERT INTO past_questions (id, subject_slug, topic_id, question_type, question_text, exam_year, marks, difficulty_level, display_order, is_published)
  VALUES (
    q3_id,
    subject_slug_val,
    topic2_id,
    'essay',
    'A trader bought 100 oranges at 3 for ₵5.00. She sold all of them at 5 for ₵10.00. Calculate:
(a) the cost price of all the oranges
(b) the selling price of all the oranges  
(c) the percentage profit made',
    2023,
    10,
    'medium',
    1,
    true
  );

  -- Answer for Q3
  INSERT INTO past_question_answers (question_id, answer_text, explanation, steps, display_order) VALUES
  (q3_id,
   '(a) Cost Price = ₵166.67
(b) Selling Price = ₵200.00
(c) Percentage Profit = 20%',
   'This is a profit and loss question. We need to find the total cost, total selling price, and then calculate percentage profit using the formula: (Profit/Cost Price) × 100%',
   'Part (a) - Cost Price:
• Cost of 3 oranges = ₵5.00
• Cost of 1 orange = ₵5.00 ÷ 3 = ₵1.67
• Cost of 100 oranges = 100 × ₵1.67 = ₵166.67

Part (b) - Selling Price:
• Selling price of 5 oranges = ₵10.00
• Selling price of 1 orange = ₵10.00 ÷ 5 = ₵2.00
• Selling price of 100 oranges = 100 × ₵2.00 = ₵200.00

Part (c) - Percentage Profit:
• Profit = SP - CP = ₵200.00 - ₵166.67 = ₵33.33
• Percentage Profit = (Profit/CP) × 100%
• = (₵33.33/₵166.67) × 100%
• = 20%',
   1);

  -- =====================================================
  -- QUESTION 4: Objective Question (Topic 2)
  -- =====================================================
  INSERT INTO past_questions (id, subject_slug, topic_id, question_type, question_text, exam_year, marks, difficulty_level, display_order, is_published)
  VALUES (
    q4_id,
    subject_slug_val,
    topic2_id,
    'objective',
    'A shopkeeper sells an article at 25% profit. If the cost price is ₵80.00, what is the selling price?',
    2021,
    2,
    'easy',
    2,
    true
  );

  -- Options for Q4
  INSERT INTO past_question_options (question_id, option_letter, option_text, is_correct, display_order) VALUES
  (q4_id, 'A', '₵95.00', false, 1),
  (q4_id, 'B', '₵100.00', true, 2),
  (q4_id, 'C', '₵105.00', false, 3),
  (q4_id, 'D', '₵120.00', false, 4);

  -- Answer for Q4
  INSERT INTO past_question_answers (question_id, answer_text, explanation, steps, display_order) VALUES
  (q4_id,
   'The answer is B: ₵100.00',
   'To find selling price with a given profit percentage, we calculate the profit amount first and add it to the cost price.',
   'Step 1: Profit = 25% of Cost Price
Step 2: Profit = 25/100 × ₵80.00 = ₵20.00
Step 3: Selling Price = Cost Price + Profit
Step 4: Selling Price = ₵80.00 + ₵20.00 = ₵100.00',
   1);

  -- =====================================================
  -- QUESTION 5: Essay Question (Topic 3)
  -- =====================================================
  INSERT INTO past_questions (id, subject_slug, topic_id, question_type, question_text, exam_year, marks, difficulty_level, display_order, is_published)
  VALUES (
    q5_id,
    subject_slug_val,
    topic3_id,
    'essay',
    'Solve the simultaneous equations:
2x + 3y = 12
x - y = 1',
    2022,
    8,
    'medium',
    1,
    true
  );

  -- Answer for Q5
  INSERT INTO past_question_answers (question_id, answer_text, explanation, steps, display_order) VALUES
  (q5_id,
   'x = 3, y = 2',
   'We can solve simultaneous equations using substitution or elimination method. Here we use substitution by expressing x from the second equation.',
   'Using Substitution Method:

Step 1: From equation (2): x - y = 1
        Therefore, x = 1 + y ... (3)

Step 2: Substitute (3) into equation (1):
        2(1 + y) + 3y = 12
        2 + 2y + 3y = 12
        2 + 5y = 12
        5y = 10
        y = 2

Step 3: Substitute y = 2 into equation (3):
        x = 1 + 2 = 3

Step 4: Verify in equation (1):
        2(3) + 3(2) = 6 + 6 = 12 ✓

Therefore, x = 3 and y = 2',
   1);

  -- =====================================================
  -- QUESTION 6: Objective Question - Hard (Topic 4)
  -- =====================================================
  INSERT INTO past_questions (id, subject_slug, topic_id, question_type, question_text, exam_year, marks, difficulty_level, display_order, is_published)
  VALUES (
    q6_id,
    subject_slug_val,
    topic4_id,
    'objective',
    'The sum of the first n terms of an arithmetic progression is given by Sₙ = 3n² + 2n. Find the common difference.',
    2023,
    4,
    'hard',
    1,
    true
  );

  -- Options for Q6
  INSERT INTO past_question_options (question_id, option_letter, option_text, is_correct, display_order) VALUES
  (q6_id, 'A', '3', false, 1),
  (q6_id, 'B', '5', false, 2),
  (q6_id, 'C', '6', true, 3),
  (q6_id, 'D', '8', false, 4);

  -- Answer for Q6
  INSERT INTO past_question_answers (question_id, answer_text, explanation, steps, display_order) VALUES
  (q6_id,
   'The answer is C: 6',
   'For an AP, if Sₙ is given, we can find individual terms using aₙ = Sₙ - Sₙ₋₁, then find the common difference d = a₂ - a₁',
   'Step 1: Find S₁ (first term, a₁):
        S₁ = 3(1)² + 2(1) = 3 + 2 = 5
        So a₁ = 5

Step 2: Find S₂:
        S₂ = 3(2)² + 2(2) = 12 + 4 = 16

Step 3: Find a₂:
        a₂ = S₂ - S₁ = 16 - 5 = 11

Step 4: Find common difference:
        d = a₂ - a₁ = 11 - 5 = 6

Therefore, the common difference is 6',
   1);

  RAISE NOTICE 'Sample questions inserted successfully!';
  RAISE NOTICE 'Topic 1 ID: %', topic1_id;
  RAISE NOTICE 'Topic 2 ID: %', topic2_id;
  RAISE NOTICE 'Questions created: 6 (4 objective, 2 essay)';
END $$;

-- =====================================================
-- Verify the data was inserted
-- =====================================================
SELECT 'Questions Summary' as info, 
       question_type, 
       COUNT(*) as count 
FROM past_questions 
GROUP BY question_type;

SELECT 'Total Options' as info, COUNT(*) as count FROM past_question_options;
SELECT 'Total Answers' as info, COUNT(*) as count FROM past_question_answers;

-- Show all inserted questions
SELECT 
  pq.id,
  pq.question_type,
  pq.exam_year,
  pq.marks,
  pq.difficulty_level,
  LEFT(pq.question_text, 50) || '...' as question_preview
FROM past_questions pq
ORDER BY pq.created_at DESC
LIMIT 10;
