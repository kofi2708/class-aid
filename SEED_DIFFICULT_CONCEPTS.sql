-- =====================================================
-- SAMPLE DIFFICULT CONCEPTS DATA
-- Run this in Supabase SQL Editor to populate example concepts
-- =====================================================

-- This script adds sample difficult concepts for Elective Mathematics
-- to demonstrate how the difficult concepts feature works

-- =====================================================
-- TOPIC-BASED CONCEPTS (linked to syllabus topics)
-- =====================================================

-- First, let's insert concepts linked to actual syllabus topics
-- We'll use a CTE to get topic IDs dynamically

-- Concept 1: Quadratic Equations (usually a Year 1 topic)
INSERT INTO difficult_concepts (
  subject_slug,
  topic_id,
  title,
  description,
  difficulty_level,
  display_order,
  is_published
)
SELECT 
  'elective-mathematics',
  t.id,
  'Completing the Square Method',
  'Students often struggle with the systematic steps of completing the square, especially when the coefficient of x² is not 1.',
  'medium',
  1,
  true
FROM syllabus_topics t
JOIN syllabus_terms tm ON t.term_id = tm.id
JOIN syllabus_years y ON tm.year_id = y.id
WHERE y.subject_slug = 'elective-mathematics'
AND t.title ILIKE '%quadratic%'
LIMIT 1
ON CONFLICT DO NOTHING;

-- Concept 2: Trigonometric Identities
INSERT INTO difficult_concepts (
  subject_slug,
  topic_id,
  title,
  description,
  difficulty_level,
  display_order,
  is_published
)
SELECT 
  'elective-mathematics',
  t.id,
  'Double Angle Formulas',
  'Memorizing and correctly applying sin(2A), cos(2A), and tan(2A) formulas in problem solving.',
  'hard',
  1,
  true
FROM syllabus_topics t
JOIN syllabus_terms tm ON t.term_id = tm.id
JOIN syllabus_years y ON tm.year_id = y.id
WHERE y.subject_slug = 'elective-mathematics'
AND (t.title ILIKE '%trig%' OR t.title ILIKE '%angle%')
LIMIT 1
ON CONFLICT DO NOTHING;

-- Concept 3: Differentiation
INSERT INTO difficult_concepts (
  subject_slug,
  topic_id,
  title,
  description,
  difficulty_level,
  display_order,
  is_published
)
SELECT 
  'elective-mathematics',
  t.id,
  'Chain Rule Application',
  'Applying the chain rule to composite functions, especially when multiple functions are nested.',
  'hard',
  1,
  true
FROM syllabus_topics t
JOIN syllabus_terms tm ON t.term_id = tm.id
JOIN syllabus_years y ON tm.year_id = y.id
WHERE y.subject_slug = 'elective-mathematics'
AND (t.title ILIKE '%differ%' OR t.title ILIKE '%calculus%')
LIMIT 1
ON CONFLICT DO NOTHING;

-- Concept 4: Integration
INSERT INTO difficult_concepts (
  subject_slug,
  topic_id,
  title,
  description,
  difficulty_level,
  display_order,
  is_published
)
SELECT 
  'elective-mathematics',
  t.id,
  'Integration by Substitution',
  'Choosing the right substitution variable and correctly transforming the limits of integration.',
  'hard',
  2,
  true
FROM syllabus_topics t
JOIN syllabus_terms tm ON t.term_id = tm.id
JOIN syllabus_years y ON tm.year_id = y.id
WHERE y.subject_slug = 'elective-mathematics'
AND (t.title ILIKE '%integ%' OR t.title ILIKE '%calculus%')
LIMIT 1
ON CONFLICT DO NOTHING;

-- =====================================================
-- GENERAL CONCEPTS (not linked to specific topics)
-- =====================================================

-- General Concept 1: Fundamentals
INSERT INTO difficult_concepts (
  subject_slug,
  topic_id,
  title,
  description,
  difficulty_level,
  category,
  display_order,
  is_published
)
VALUES (
  'elective-mathematics',
  NULL,
  'Converting Between Number Bases',
  'Converting numbers from decimal to binary, octal, or hexadecimal and vice versa.',
  'medium',
  'Fundamentals',
  1,
  true
)
ON CONFLICT DO NOTHING;

-- General Concept 2: Problem Solving
INSERT INTO difficult_concepts (
  subject_slug,
  topic_id,
  title,
  description,
  difficulty_level,
  category,
  display_order,
  is_published
)
VALUES (
  'elective-mathematics',
  NULL,
  'Word Problem Translation',
  'Converting word problems into mathematical equations and identifying what to solve for.',
  'medium',
  'Problem Solving',
  1,
  true
)
ON CONFLICT DO NOTHING;

-- General Concept 3: Exam Tips
INSERT INTO difficult_concepts (
  subject_slug,
  topic_id,
  title,
  description,
  difficulty_level,
  category,
  display_order,
  is_published
)
VALUES (
  'elective-mathematics',
  NULL,
  'Time Management in WASSCE',
  'Strategies for allocating time effectively across different sections of the exam.',
  'easy',
  'Exam Tips',
  1,
  true
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- ADD EXPLANATIONS FOR CONCEPTS
-- =====================================================

-- Add explanations for "Completing the Square Method"
INSERT INTO concept_explanations (concept_id, section_title, content, section_order)
SELECT 
  dc.id,
  'What is Completing the Square?',
  'Completing the square is a technique used to solve quadratic equations by transforming them into a perfect square trinomial. This method is essential when the quadratic formula seems complex or when you need to find the vertex of a parabola.

The general form is: ax² + bx + c = 0

The goal is to rewrite this as: a(x + p)² + q = 0',
  1
FROM difficult_concepts dc
WHERE dc.title = 'Completing the Square Method'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO concept_explanations (concept_id, section_title, content, section_order)
SELECT 
  dc.id,
  'Step-by-Step Process',
  '**Step 1:** If a ≠ 1, divide the entire equation by a.

**Step 2:** Move the constant term to the right side.

**Step 3:** Take half of the coefficient of x, square it, and add it to both sides.

**Step 4:** Factor the left side as a perfect square.

**Step 5:** Take the square root of both sides and solve for x.

**Example:**
Solve x² + 6x + 5 = 0

1. Already has a = 1
2. x² + 6x = -5
3. Half of 6 is 3, and 3² = 9. Add 9 to both sides: x² + 6x + 9 = 4
4. Factor: (x + 3)² = 4
5. Take square root: x + 3 = ±2, so x = -1 or x = -5',
  2
FROM difficult_concepts dc
WHERE dc.title = 'Completing the Square Method'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO concept_explanations (concept_id, section_title, content, section_order)
SELECT 
  dc.id,
  'Common Mistakes to Avoid',
  '❌ **Mistake 1:** Forgetting to add the same value to both sides
When you add (b/2)² to one side, you MUST add it to the other side too.

❌ **Mistake 2:** Not dividing by a first when a ≠ 1
If your equation is 2x² + 8x + 6 = 0, divide everything by 2 first!

❌ **Mistake 3:** Forgetting the ± when taking square roots
When you take √(x + 3)² = √4, remember that √4 = ±2, not just 2.

✅ **Pro Tip:** Always check your answers by substituting back into the original equation.',
  3
FROM difficult_concepts dc
WHERE dc.title = 'Completing the Square Method'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

-- Add explanations for "Chain Rule Application"
INSERT INTO concept_explanations (concept_id, section_title, content, section_order)
SELECT 
  dc.id,
  'Understanding the Chain Rule',
  'The Chain Rule is used when differentiating composite functions - functions within functions.

If y = f(g(x)), then:
**dy/dx = f''(g(x)) × g''(x)**

In simpler terms: "Derivative of the outside × Derivative of the inside"

**Example:** If y = (3x + 2)⁵
- Outside function: u⁵ (where u = 3x + 2)
- Inside function: 3x + 2

dy/dx = 5(3x + 2)⁴ × 3 = 15(3x + 2)⁴',
  1
FROM difficult_concepts dc
WHERE dc.title = 'Chain Rule Application'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO concept_explanations (concept_id, section_title, content, section_order)
SELECT 
  dc.id,
  'Practice Problems',
  '**Problem 1:** Differentiate y = sin(x²)
- Outside: sin(u), derivative = cos(u)
- Inside: x², derivative = 2x
- Answer: dy/dx = cos(x²) × 2x = 2x·cos(x²)

**Problem 2:** Differentiate y = e^(3x+1)
- Outside: eᵘ, derivative = eᵘ
- Inside: 3x+1, derivative = 3
- Answer: dy/dx = 3e^(3x+1)

**Problem 3:** Differentiate y = √(5x² - 2x)
- Rewrite as y = (5x² - 2x)^(1/2)
- Outside: u^(1/2), derivative = (1/2)u^(-1/2)
- Inside: 5x² - 2x, derivative = 10x - 2
- Answer: dy/dx = (10x - 2) / (2√(5x² - 2x))',
  2
FROM difficult_concepts dc
WHERE dc.title = 'Chain Rule Application'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

-- =====================================================
-- ADD SAMPLE VIDEOS FOR CONCEPTS
-- =====================================================

-- Video for "Completing the Square Method"
INSERT INTO concept_videos (concept_id, title, description, video_url, video_type, duration_seconds, display_order)
SELECT 
  dc.id,
  'Completing the Square - Full Tutorial',
  'A comprehensive walkthrough of the completing the square method with multiple examples.',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'youtube',
  720,
  1
FROM difficult_concepts dc
WHERE dc.title = 'Completing the Square Method'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

-- Video for "Chain Rule Application"
INSERT INTO concept_videos (concept_id, title, description, video_url, video_type, duration_seconds, display_order)
SELECT 
  dc.id,
  'Mastering the Chain Rule',
  'Step-by-step explanation of the chain rule with exam-style questions.',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'youtube',
  900,
  1
FROM difficult_concepts dc
WHERE dc.title = 'Chain Rule Application'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO concept_videos (concept_id, title, description, video_url, video_type, duration_seconds, display_order)
SELECT 
  dc.id,
  'Chain Rule Practice Problems',
  'Solving 10 chain rule problems from WASSCE past questions.',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'youtube',
  1200,
  2
FROM difficult_concepts dc
WHERE dc.title = 'Chain Rule Application'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

-- Video for "Double Angle Formulas"
INSERT INTO concept_videos (concept_id, title, description, video_url, video_type, duration_seconds, display_order)
SELECT 
  dc.id,
  'Double Angle Formulas Made Easy',
  'Learn all the double angle formulas and how to apply them in exams.',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'youtube',
  600,
  1
FROM difficult_concepts dc
WHERE dc.title = 'Double Angle Formulas'
AND dc.subject_slug = 'elective-mathematics'
LIMIT 1
ON CONFLICT DO NOTHING;

-- =====================================================
-- VERIFICATION QUERY
-- =====================================================

-- Run this to see what was inserted:
-- SELECT 
--   dc.title,
--   dc.difficulty_level,
--   dc.topic_id IS NOT NULL as is_topic_based,
--   dc.category,
--   (SELECT COUNT(*) FROM concept_videos cv WHERE cv.concept_id = dc.id) as video_count,
--   (SELECT COUNT(*) FROM concept_explanations ce WHERE ce.concept_id = dc.id) as explanation_count
-- FROM difficult_concepts dc
-- WHERE dc.subject_slug = 'elective-mathematics'
-- ORDER BY dc.created_at DESC;

SELECT 'Sample difficult concepts added successfully!' as status;
