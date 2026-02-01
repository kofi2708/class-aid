-- =====================================================
-- SYLLABUS DATA SEED FILE
-- Run this in Supabase SQL Editor to populate the database
-- =====================================================

-- First, clear any existing data (optional - comment out if you want to keep existing data)
-- DELETE FROM syllabus_topics;
-- DELETE FROM syllabus_terms;
-- DELETE FROM syllabus_years;

-- =====================================================
-- ELECTIVE MATHEMATICS SYLLABUS
-- =====================================================

-- Year 1 (SHS 1)
INSERT INTO syllabus_years (subject_slug, name, display_order)
VALUES ('elective-mathematics', 'Year 1 (SHS 1)', 1)
ON CONFLICT DO NOTHING;

-- Get the year ID for Year 1
WITH em_year1 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 1 (SHS 1)'
  LIMIT 1
)
-- Year 1, Term 1
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'First Term', 'Foundation concepts and algebraic structures', 1
FROM em_year1
ON CONFLICT DO NOTHING;

WITH em_year1 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 1 (SHS 1)'
  LIMIT 1
)
-- Year 1, Term 2
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Second Term', 'Trigonometry and coordinate geometry', 2
FROM em_year1
ON CONFLICT DO NOTHING;

WITH em_year1 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 1 (SHS 1)'
  LIMIT 1
)
-- Year 1, Term 3
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Third Term', 'Statistics and probability foundations', 3
FROM em_year1
ON CONFLICT DO NOTHING;

-- Year 2 (SHS 2)
INSERT INTO syllabus_years (subject_slug, name, display_order)
VALUES ('elective-mathematics', 'Year 2 (SHS 2)', 2)
ON CONFLICT DO NOTHING;

WITH em_year2 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 2 (SHS 2)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'First Term', 'Advanced algebra and functions', 1
FROM em_year2
ON CONFLICT DO NOTHING;

WITH em_year2 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 2 (SHS 2)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Second Term', 'Calculus introduction and applications', 2
FROM em_year2
ON CONFLICT DO NOTHING;

WITH em_year2 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 2 (SHS 2)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Third Term', 'Integration and further applications', 3
FROM em_year2
ON CONFLICT DO NOTHING;

-- Year 3 (SHS 3)
INSERT INTO syllabus_years (subject_slug, name, display_order)
VALUES ('elective-mathematics', 'Year 3 (SHS 3)', 3)
ON CONFLICT DO NOTHING;

WITH em_year3 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 3 (SHS 3)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'First Term', 'Advanced calculus and applications', 1
FROM em_year3
ON CONFLICT DO NOTHING;

WITH em_year3 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 3 (SHS 3)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Second Term', 'Statistics and probability advanced', 2
FROM em_year3
ON CONFLICT DO NOTHING;

WITH em_year3 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'elective-mathematics' AND name = 'Year 3 (SHS 3)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Third Term', 'Revision and exam preparation', 3
FROM em_year3
ON CONFLICT DO NOTHING;

-- =====================================================
-- CORE MATHEMATICS SYLLABUS
-- =====================================================

-- Year 1 (SHS 1)
INSERT INTO syllabus_years (subject_slug, name, display_order)
VALUES ('core-mathematics', 'Year 1 (SHS 1)', 1)
ON CONFLICT DO NOTHING;

WITH cm_year1 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 1 (SHS 1)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'First Term', 'Foundation concepts and number systems', 1
FROM cm_year1
ON CONFLICT DO NOTHING;

WITH cm_year1 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 1 (SHS 1)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Second Term', 'Functions, geometry, and equations', 2
FROM cm_year1
ON CONFLICT DO NOTHING;

WITH cm_year1 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 1 (SHS 1)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Third Term', 'Statistics, transformations, and commercial arithmetic', 3
FROM cm_year1
ON CONFLICT DO NOTHING;

-- Year 2 (SHS 2)
INSERT INTO syllabus_years (subject_slug, name, display_order)
VALUES ('core-mathematics', 'Year 2 (SHS 2)', 2)
ON CONFLICT DO NOTHING;

WITH cm_year2 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 2 (SHS 2)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'First Term', 'Modular arithmetic, indices, and equations', 1
FROM cm_year2
ON CONFLICT DO NOTHING;

WITH cm_year2 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 2 (SHS 2)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Second Term', 'Variation, statistics, and quadratic functions', 2
FROM cm_year2
ON CONFLICT DO NOTHING;

WITH cm_year2 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 2 (SHS 2)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Third Term', 'Mensuration, geometry, trigonometry, and sequences', 3
FROM cm_year2
ON CONFLICT DO NOTHING;

-- Year 3 (SHS 3)
INSERT INTO syllabus_years (subject_slug, name, display_order)
VALUES ('core-mathematics', 'Year 3 (SHS 3)', 3)
ON CONFLICT DO NOTHING;

WITH cm_year3 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 3 (SHS 3)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'First Term', 'Constructions and advanced mensuration', 1
FROM cm_year3
ON CONFLICT DO NOTHING;

WITH cm_year3 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 3 (SHS 3)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Second Term', 'Advanced trigonometry and comprehensive review', 2
FROM cm_year3
ON CONFLICT DO NOTHING;

WITH cm_year3 AS (
  SELECT id FROM syllabus_years 
  WHERE subject_slug = 'core-mathematics' AND name = 'Year 3 (SHS 3)'
  LIMIT 1
)
INSERT INTO syllabus_terms (year_id, name, description, display_order)
SELECT id, 'Third Term', 'Final revision and WASSCE preparation', 3
FROM cm_year3
ON CONFLICT DO NOTHING;

-- =====================================================
-- NOW INSERT TOPICS FOR ELECTIVE MATHEMATICS
-- =====================================================

-- Elective Math Year 1, Term 1 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Sets and Operations', 'Introduction to set theory, Venn diagrams, and set operations', '3 weeks',
   ARRAY['Define and identify different types of sets', 'Perform operations on sets (union, intersection, complement)', 'Use Venn diagrams to solve problems', 'Apply set theory to real-world scenarios'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Real Number System', 'Properties of real numbers and number operations', '2 weeks',
   ARRAY['Classify numbers in the real number system', 'Understand properties of rational and irrational numbers', 'Perform operations with surds', 'Simplify expressions involving indices'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Algebraic Expressions', 'Manipulation and simplification of algebraic expressions', '3 weeks',
   ARRAY['Expand and factorize algebraic expressions', 'Simplify complex algebraic fractions', 'Solve polynomial equations', 'Apply the remainder and factor theorems'], 3
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Quadratic Functions', 'Study of quadratic equations and their graphs', '4 weeks',
   ARRAY['Solve quadratic equations by various methods', 'Analyze the nature of roots using discriminant', 'Sketch graphs of quadratic functions', 'Find maximum and minimum values'], 4
FROM term
ON CONFLICT DO NOTHING;

-- Elective Math Year 1, Term 2 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Trigonometric Ratios', 'Fundamental trigonometric functions and identities', '4 weeks',
   ARRAY['Define trigonometric ratios for any angle', 'Prove and apply trigonometric identities', 'Solve trigonometric equations', 'Apply to real-world problems'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Coordinate Geometry I', 'Lines, distances, and basic coordinate concepts', '3 weeks',
   ARRAY['Calculate distance between two points', 'Find midpoint of a line segment', 'Determine gradients and equations of lines', 'Analyze parallel and perpendicular lines'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Sequences and Series', 'Arithmetic and geometric progressions', '4 weeks',
   ARRAY['Identify arithmetic and geometric sequences', 'Find nth terms of sequences', 'Calculate sums of series', 'Solve real-world sequence problems'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Elective Math Year 1, Term 3 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Statistics I', 'Data collection, presentation, and measures of central tendency', '4 weeks',
   ARRAY['Collect and organize statistical data', 'Present data using charts and graphs', 'Calculate mean, median, and mode', 'Interpret statistical measures'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Probability I', 'Basic probability concepts and calculations', '4 weeks',
   ARRAY['Understand probability terminology', 'Calculate simple probabilities', 'Apply addition and multiplication rules', 'Solve problems using probability trees'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Vectors in 2D', 'Introduction to vector quantities and operations', '3 weeks',
   ARRAY['Represent vectors in component form', 'Perform vector addition and subtraction', 'Calculate magnitude and direction', 'Apply vectors to geometry problems'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Elective Math Year 2, Term 1 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Polynomials', 'Advanced polynomial operations and theorems', '3 weeks',
   ARRAY['Divide polynomials using various methods', 'Apply remainder and factor theorems', 'Solve polynomial equations', 'Sketch polynomial graphs'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Rational Functions', 'Study of functions with polynomial numerator and denominator', '3 weeks',
   ARRAY['Identify domain and range', 'Find asymptotes and intercepts', 'Sketch rational function graphs', 'Solve rational equations and inequalities'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Indices and Logarithms', 'Laws of indices and logarithmic functions', '4 weeks',
   ARRAY['Apply laws of indices', 'Convert between exponential and logarithmic forms', 'Solve exponential and logarithmic equations', 'Apply to real-world problems'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Elective Math Year 2, Term 2 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Limits and Continuity', 'Foundation concepts for calculus', '2 weeks',
   ARRAY['Understand the concept of limits', 'Evaluate limits algebraically', 'Identify continuous and discontinuous functions', 'Apply limits to rate problems'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Differentiation I', 'Basic differentiation techniques', '5 weeks',
   ARRAY['Differentiate from first principles', 'Apply differentiation rules', 'Find gradients and tangent equations', 'Solve rate of change problems'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Applications of Differentiation', 'Practical applications of derivatives', '4 weeks',
   ARRAY['Find maximum and minimum values', 'Solve optimization problems', 'Analyze motion using calculus', 'Sketch curves using derivatives'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Elective Math Year 2, Term 3 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Integration I', 'Anti-differentiation and basic integration', '4 weeks',
   ARRAY['Understand integration as reverse of differentiation', 'Apply basic integration rules', 'Evaluate definite integrals', 'Calculate areas under curves'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Coordinate Geometry II', 'Circles and conic sections', '4 weeks',
   ARRAY['Write equations of circles', 'Find intersections of lines and circles', 'Understand basic conic sections', 'Solve geometric problems algebraically'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Matrices I', 'Introduction to matrix algebra', '3 weeks',
   ARRAY['Perform matrix operations', 'Find determinants and inverses', 'Solve systems of linear equations', 'Apply matrices to transformations'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Elective Math Year 3, Term 1 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Differentiation II', 'Advanced differentiation techniques', '4 weeks',
   ARRAY['Differentiate trigonometric functions', 'Apply chain rule and product rule', 'Differentiate exponential and logarithmic functions', 'Solve complex rate problems'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Integration II', 'Advanced integration methods', '4 weeks',
   ARRAY['Integrate by substitution', 'Apply integration by parts', 'Integrate trigonometric functions', 'Solve differential equations'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Further Trigonometry', 'Advanced trigonometric concepts', '3 weeks',
   ARRAY['Use compound angle formulae', 'Apply double angle formulae', 'Solve complex trigonometric equations', 'Prove advanced identities'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Elective Math Year 3, Term 2 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Statistics II', 'Measures of dispersion and regression', '4 weeks',
   ARRAY['Calculate variance and standard deviation', 'Understand normal distribution', 'Perform linear regression analysis', 'Interpret correlation coefficients'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Probability II', 'Advanced probability concepts', '4 weeks',
   ARRAY['Apply conditional probability', 'Use Bayes theorem', 'Understand probability distributions', 'Solve complex probability problems'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Vectors II', 'Advanced vector operations', '3 weeks',
   ARRAY['Work with 3D vectors', 'Calculate scalar and vector products', 'Apply vectors to mechanics', 'Solve geometric problems using vectors'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Elective Math Year 3, Term 3 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Comprehensive Review', 'Review of all major topics', '4 weeks',
   ARRAY['Review algebraic techniques', 'Practice calculus problems', 'Revise statistics and probability', 'Master coordinate geometry'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'elective-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'WASSCE Preparation', 'Exam techniques and past paper practice', '6 weeks',
   ARRAY['Practice past WASSCE questions', 'Master exam time management', 'Learn answer presentation techniques', 'Build confidence for final exams'], 2
FROM term
ON CONFLICT DO NOTHING;

-- =====================================================
-- NOW INSERT TOPICS FOR CORE MATHEMATICS
-- =====================================================

-- Core Math Year 1, Term 1 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Sets and Operations on Sets', 'Introduction to set theory, Venn diagrams, and set operations', '3 weeks',
   ARRAY['Define and identify different types of sets (finite, infinite, empty, universal)', 'Perform operations on sets (union, intersection, complement, difference)', 'Use Venn diagrams to solve problems involving up to three sets', 'Apply set theory to real-world scenarios and word problems'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Real Number System', 'Classification and properties of real numbers', '2 weeks',
   ARRAY['Classify numbers as natural, whole, integers, rational, or irrational', 'Understand properties of real numbers (commutative, associative, distributive)', 'Represent numbers on the number line', 'Perform operations with different types of real numbers'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Algebraic Expressions', 'Manipulation and simplification of algebraic expressions', '3 weeks',
   ARRAY['Expand and factorize algebraic expressions', 'Simplify algebraic fractions', 'Perform operations on polynomials', 'Apply algebraic identities (a+b)², (a-b)², (a+b)(a-b)'], 3
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Surds', 'Operations involving surds and rationalization', '2 weeks',
   ARRAY['Simplify surds and express in simplest form', 'Perform addition, subtraction, multiplication of surds', 'Rationalize denominators containing surds', 'Solve equations involving surds'], 4
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Number Bases', 'Conversion and operations in different number bases', '2 weeks',
   ARRAY['Convert numbers between different bases (binary, octal, decimal)', 'Perform addition and subtraction in various bases', 'Perform multiplication and division in various bases', 'Apply number bases to computer science concepts'], 5
FROM term
ON CONFLICT DO NOTHING;

-- Core Math Year 1, Term 2 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Relations and Functions', 'Understanding relations, functions, and their representations', '3 weeks',
   ARRAY['Distinguish between relations and functions', 'Identify domain, co-domain, and range', 'Represent functions using ordered pairs, tables, and graphs', 'Identify types of functions (one-to-one, onto, many-to-one)'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Plane Geometry (Fundamentals)', 'Basic geometric concepts, angles, and triangles', '3 weeks',
   ARRAY['Understand points, lines, line segments, and rays', 'Classify and measure angles (acute, right, obtuse, reflex)', 'Apply properties of parallel lines cut by a transversal', 'Prove and apply properties of triangles (angle sum, exterior angle)'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Linear Equations and Inequalities', 'Solving linear equations and representing inequalities', '3 weeks',
   ARRAY['Solve linear equations in one variable', 'Solve and graph linear inequalities', 'Solve word problems involving linear equations', 'Represent solutions on the number line'], 3
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Bearing and Vectors in a Plane', 'Compass bearing and introduction to vectors', '3 weeks',
   ARRAY['Read and interpret compass bearings', 'Calculate distances and angles using bearings', 'Represent vectors graphically and in component form', 'Perform basic vector addition and subtraction'], 4
FROM term
ON CONFLICT DO NOTHING;

-- Core Math Year 1, Term 3 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Statistics I (Descriptive Statistics)', 'Data collection, presentation, and measures of central tendency', '4 weeks',
   ARRAY['Collect and organize ungrouped data', 'Present data using bar charts, pie charts, and pictograms', 'Calculate mean, median, and mode for ungrouped data', 'Interpret statistical measures in context'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Rigid Motion I (Basic Transformations)', 'Introduction to geometric transformations', '3 weeks',
   ARRAY['Perform and identify reflections', 'Perform and identify rotations about a point', 'Perform and identify translations', 'Describe transformations using coordinates'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Ratio and Rates', 'Understanding and applying ratios and rates', '2 weeks',
   ARRAY['Express quantities as ratios in simplest form', 'Divide quantities in given ratios', 'Understand and calculate rates (speed, unit price)', 'Solve word problems involving ratio and rates'], 3
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 1 (SHS 1)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Percentages I', 'Basic percentage calculations and applications', '2 weeks',
   ARRAY['Convert between fractions, decimals, and percentages', 'Calculate percentage increase and decrease', 'Apply percentages to profit and loss', 'Solve real-world percentage problems'], 4
FROM term
ON CONFLICT DO NOTHING;

-- Core Math Year 2, Term 1 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Modular Arithmetic', 'Arithmetic operations in modular systems', '3 weeks',
   ARRAY['Understand the concept of modular arithmetic', 'Perform addition and subtraction in modular systems', 'Perform multiplication in modular systems', 'Solve simple equations in modular arithmetic'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Indices and Logarithms', 'Laws of indices and introduction to logarithms', '4 weeks',
   ARRAY['Apply laws of indices (multiplication, division, power)', 'Simplify expressions involving indices', 'Understand the relationship between indices and logarithms', 'Use logarithm tables and calculators for calculations'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Simultaneous Linear Equations', 'Solving systems of linear equations', '3 weeks',
   ARRAY['Solve simultaneous equations by substitution method', 'Solve simultaneous equations by elimination method', 'Solve simultaneous equations graphically', 'Apply to word problems involving two unknowns'], 3
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Percentages II', 'Compound interest and advanced percentage applications', '2 weeks',
   ARRAY['Calculate simple and compound interest', 'Apply compound interest formula', 'Solve problems involving depreciation', 'Calculate hire purchase and installment payments'], 4
FROM term
ON CONFLICT DO NOTHING;

-- Core Math Year 2, Term 2 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Variation (Direct and Inverse)', 'Understanding different types of variation', '3 weeks',
   ARRAY['Identify and solve direct variation problems', 'Identify and solve inverse variation problems', 'Solve joint and partial variation problems', 'Apply variation to real-world situations'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Statistics II (Grouped Data)', 'Statistical analysis of grouped data', '4 weeks',
   ARRAY['Construct frequency distribution tables', 'Calculate mean, median, and mode for grouped data', 'Draw and interpret histograms and frequency polygons', 'Calculate cumulative frequency and draw ogives'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Quadratic Functions and Equations', 'Study of quadratic expressions, equations, and graphs', '4 weeks',
   ARRAY['Factorize quadratic expressions', 'Solve quadratic equations by factorization', 'Solve quadratic equations using the quadratic formula', 'Sketch and interpret graphs of quadratic functions'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Core Math Year 2, Term 3 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Mensuration I (Area and Volume Basics)', 'Calculating areas and volumes of basic shapes', '3 weeks',
   ARRAY['Calculate areas of rectangles, triangles, circles, and trapeziums', 'Calculate volumes of cubes, cuboids, cylinders, and cones', 'Calculate surface areas of 3D shapes', 'Solve real-world mensuration problems'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Plane Geometry II (Circle Theorems)', 'Properties and theorems related to circles', '3 weeks',
   ARRAY['Apply angle in a semicircle theorem', 'Apply angles in the same segment theorem', 'Apply cyclic quadrilateral properties', 'Apply tangent and chord properties'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Trigonometry I (Ratios and Applications)', 'Trigonometric ratios and solving triangles', '4 weeks',
   ARRAY['Define sine, cosine, and tangent ratios', 'Find trigonometric ratios of special angles (30°, 45°, 60°)', 'Solve right-angled triangles using trigonometry', 'Apply sine and cosine rules to any triangle'], 3
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Sequences and Series', 'Arithmetic and geometric progressions', '3 weeks',
   ARRAY['Identify arithmetic sequences and find nth term', 'Calculate sum of arithmetic series', 'Identify geometric sequences and find nth term', 'Calculate sum of geometric series (finite)'], 4
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 2 (SHS 2)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Rigid Motion II and Enlargement', 'Combined transformations and enlargement', '2 weeks',
   ARRAY['Combine two or more transformations', 'Perform enlargement with positive scale factors', 'Perform enlargement with negative scale factors', 'Describe single transformations equivalent to combined ones'], 5
FROM term
ON CONFLICT DO NOTHING;

-- Core Math Year 3, Term 1 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Constructions (Ruler and Compass Work)', 'Geometric constructions using ruler and compass', '4 weeks',
   ARRAY['Construct angles of 30°, 45°, 60°, 90° using compass', 'Bisect lines and angles accurately', 'Construct perpendicular and parallel lines', 'Construct triangles given various conditions', 'Construct loci (equidistant from points and lines)'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Mensuration II (Composite Solids)', 'Advanced surface area and volume calculations', '4 weeks',
   ARRAY['Calculate surface area of composite solids', 'Calculate volume of composite solids', 'Calculate surface area and volume of spheres and hemispheres', 'Calculate surface area and volume of pyramids and frustums', 'Solve problems involving sectors and segments of circles'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'First Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Logical Reasoning', 'Problem reasoning and logic skills', '3 weeks',
   ARRAY['Identify logical statements and their negations', 'Construct truth tables for compound statements', 'Understand logical implications and equivalences', 'Apply logical reasoning to mathematical proofs', 'Solve problems using deductive and inductive reasoning'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Core Math Year 3, Term 2 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Trigonometry II (Advanced Applications)', 'Graphs, identities, and advanced problem solving', '4 weeks',
   ARRAY['Sketch graphs of sine, cosine, and tangent functions', 'Solve trigonometric equations', 'Apply trigonometry to 3D problems', 'Solve problems involving angles of elevation and depression', 'Use area of triangle formula (½abSinC)'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Comprehensive Review - Algebra', 'Review of all algebraic topics', '3 weeks',
   ARRAY['Revise algebraic expressions and factorization', 'Practice equations (linear, simultaneous, quadratic)', 'Review indices, logarithms, and surds', 'Master variation and algebraic fractions'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Second Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Comprehensive Review - Geometry & Mensuration', 'Review of geometry and measurement topics', '3 weeks',
   ARRAY['Revise plane geometry and circle theorems', 'Practice mensuration calculations', 'Review constructions and loci', 'Master coordinate geometry concepts'], 3
FROM term
ON CONFLICT DO NOTHING;

-- Core Math Year 3, Term 3 Topics
WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Comprehensive Review - Statistics & Probability', 'Review of statistics and probability', '2 weeks',
   ARRAY['Revise measures of central tendency and dispersion', 'Practice histogram and ogive interpretation', 'Review probability calculations', 'Master data presentation techniques'], 1
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'WASSCE Past Questions Practice', 'Intensive practice with past examination questions', '4 weeks',
   ARRAY['Practice Paper 1 (Objective) questions', 'Practice Paper 2 (Essay) questions', 'Master time management strategies', 'Learn presentation and marking scheme techniques'], 2
FROM term
ON CONFLICT DO NOTHING;

WITH term AS (
  SELECT t.id FROM syllabus_terms t
  JOIN syllabus_years y ON t.year_id = y.id
  WHERE y.subject_slug = 'core-mathematics' 
    AND y.name = 'Year 3 (SHS 3)' 
    AND t.name = 'Third Term'
  LIMIT 1
)
INSERT INTO syllabus_topics (term_id, title, description, duration, objectives, display_order)
SELECT id, 'Final Preparation', 'Last-minute revision and exam readiness', '2 weeks',
   ARRAY['Review commonly examined topics', 'Address weak areas identified in practice', 'Build confidence and reduce exam anxiety', 'Prepare materials and finalize strategies'], 3
FROM term
ON CONFLICT DO NOTHING;


-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check what was inserted
SELECT 'Years' as type, COUNT(*) as count FROM syllabus_years
UNION ALL
SELECT 'Terms' as type, COUNT(*) as count FROM syllabus_terms
UNION ALL
SELECT 'Topics' as type, COUNT(*) as count FROM syllabus_topics;

-- View the structure
SELECT 
  y.subject_slug,
  y.name as year_name,
  t.name as term_name,
  COUNT(tp.id) as topic_count
FROM syllabus_years y
LEFT JOIN syllabus_terms t ON t.year_id = y.id
LEFT JOIN syllabus_topics tp ON tp.term_id = t.id
GROUP BY y.subject_slug, y.name, t.name, y.display_order, t.display_order
ORDER BY y.subject_slug, y.display_order, t.display_order;
