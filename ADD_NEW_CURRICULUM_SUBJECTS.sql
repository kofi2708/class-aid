-- ============================================
-- ADD NEW CURRICULUM SUBJECTS
-- ============================================
-- This script adds the following new curriculum subjects:
-- 1. Physics
-- 2. Chemistry
-- 3. Biology
-- 4. Additional Mathematics (Add Maths)
-- 5. General Science
-- ============================================

-- Insert new curriculum subjects
INSERT INTO subjects (slug, name, short_name, icon_name, color, background_color, description, full_description, difficulty, exam_format, grading_system, display_order) VALUES
  (
    'physics',
    'Physics',
    'Physics',
    'Zap',
    '#2563EB',
    '#2563EB15',
    'Study of matter, energy, and the fundamental forces of nature',
    'Physics explores the fundamental principles governing the natural world, from mechanics and thermodynamics to electromagnetism and modern physics. This new curriculum subject prepares students for careers in engineering, technology, and scientific research.',
    'Elective',
    'Written examination with practical components',
    'A1-F9 grading scale based on NaCCA standards',
    10
  ),
  (
    'chemistry',
    'Chemistry',
    'Chemistry',
    'FlaskConical',
    '#EAB308',
    '#EAB30815',
    'Study of matter, its properties, composition, and transformations',
    'Chemistry examines the composition, structure, properties, and reactions of matter. This new curriculum subject covers organic, inorganic, and physical chemistry, preparing students for careers in pharmaceuticals, chemical engineering, and research.',
    'Elective',
    'Written examination with practical components',
    'A1-F9 grading scale based on NaCCA standards',
    11
  ),
  (
    'biology',
    'Biology',
    'Biology',
    'Dna',
    '#16A34A',
    '#16A34A15',
    'Study of living organisms, their structure, function, and evolution',
    'Biology explores the diversity of life, from molecular biology to ecosystems. This new curriculum subject covers genetics, physiology, ecology, and evolution, preparing students for careers in medicine, biotechnology, and environmental science.',
    'Elective',
    'Written examination with practical components',
    'A1-F9 grading scale based on NaCCA standards',
    12
  ),
  (
    'additional-mathematics',
    'Additional Mathematics',
    'Add Maths',
    'Calculator',
    '#9333EA',
    '#9333EA15',
    'Advanced mathematical concepts building on core mathematics foundations',
    'Additional Mathematics extends beyond core mathematics to cover advanced algebra, calculus, statistics, and mathematical reasoning. This new curriculum subject is essential for students pursuing STEM careers.',
    'Elective',
    'Written examination with multiple-choice and essay questions',
    'A1-F9 grading scale based on NaCCA standards',
    13
  ),
  (
    'general-science',
    'General Science',
    'Gen Science',
    'Atom',
    '#14B8A6',
    '#14B8A615',
    'Comprehensive introduction to scientific principles and methods',
    'General Science provides a broad foundation in scientific thinking, covering fundamental concepts from physics, chemistry, and biology. This new curriculum subject develops scientific literacy and critical thinking skills.',
    'Core',
    'Written examination with practical components',
    'A1-F9 grading scale based on NaCCA standards',
    14
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name,
  icon_name = EXCLUDED.icon_name,
  color = EXCLUDED.color,
  background_color = EXCLUDED.background_color,
  description = EXCLUDED.description,
  full_description = EXCLUDED.full_description,
  difficulty = EXCLUDED.difficulty,
  exam_format = EXCLUDED.exam_format,
  grading_system = EXCLUDED.grading_system,
  display_order = EXCLUDED.display_order,
  is_active = true;

-- ============================================
-- ADD TOPICS FOR NEW CURRICULUM SUBJECTS
-- ============================================

-- Physics Topics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Mechanics and Motion', 1),
    ('Waves and Sound', 2),
    ('Electricity and Magnetism', 3),
    ('Thermal Physics', 4),
    ('Optics and Light', 5),
    ('Modern Physics', 6),
    ('Nuclear Physics', 7),
    ('Energy and Power', 8),
    ('Fluid Mechanics', 9),
    ('Practical Physics', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'physics'
ON CONFLICT DO NOTHING;

-- Chemistry Topics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Atomic Structure and Periodic Table', 1),
    ('Chemical Bonding', 2),
    ('States of Matter', 3),
    ('Chemical Reactions and Equations', 4),
    ('Organic Chemistry', 5),
    ('Acids, Bases and Salts', 6),
    ('Electrochemistry', 7),
    ('Thermochemistry', 8),
    ('Environmental Chemistry', 9),
    ('Practical Chemistry', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'chemistry'
ON CONFLICT DO NOTHING;

-- Biology Topics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Cell Biology', 1),
    ('Genetics and Heredity', 2),
    ('Evolution and Diversity', 3),
    ('Human Physiology', 4),
    ('Plant Biology', 5),
    ('Ecology and Environment', 6),
    ('Microbiology', 7),
    ('Reproduction and Development', 8),
    ('Nutrition and Digestion', 9),
    ('Practical Biology', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'biology'
ON CONFLICT DO NOTHING;

-- Additional Mathematics Topics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Advanced Algebra', 1),
    ('Functions and Graphs', 2),
    ('Calculus (Differentiation)', 3),
    ('Calculus (Integration)', 4),
    ('Trigonometry', 5),
    ('Coordinate Geometry', 6),
    ('Statistics and Probability', 7),
    ('Vectors', 8),
    ('Sequences and Series', 9),
    ('Mathematical Reasoning', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'additional-mathematics'
ON CONFLICT DO NOTHING;

-- General Science Topics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Scientific Method and Inquiry', 1),
    ('Matter and Its Properties', 2),
    ('Energy and Its Forms', 3),
    ('Forces and Motion', 4),
    ('Life Processes', 5),
    ('Human Body Systems', 6),
    ('Earth and Space Science', 7),
    ('Environmental Science', 8),
    ('Technology and Society', 9),
    ('Practical Science Skills', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'general-science'
ON CONFLICT DO NOTHING;

-- ============================================
-- ADD CAREER PATHS FOR NEW CURRICULUM SUBJECTS
-- ============================================

-- Physics Career Paths
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Engineering (Mechanical, Electrical, Civil)', 1),
    ('Physics Research and Academia', 2),
    ('Aerospace and Aviation', 3),
    ('Medical Physics', 4),
    ('Renewable Energy', 5),
    ('Telecommunications', 6),
    ('Nuclear Science', 7),
    ('Geophysics', 8)
  ) AS careers(career, order_num)
WHERE slug = 'physics'
ON CONFLICT DO NOTHING;

-- Chemistry Career Paths
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Pharmaceutical Science', 1),
    ('Chemical Engineering', 2),
    ('Medicine and Healthcare', 3),
    ('Food Science', 4),
    ('Environmental Chemistry', 5),
    ('Materials Science', 6),
    ('Forensic Science', 7),
    ('Cosmetics Industry', 8)
  ) AS careers(career, order_num)
WHERE slug = 'chemistry'
ON CONFLICT DO NOTHING;

-- Biology Career Paths
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Medicine and Surgery', 1),
    ('Nursing and Midwifery', 2),
    ('Biotechnology', 3),
    ('Marine Biology', 4),
    ('Conservation and Wildlife', 5),
    ('Genetics and Genomics', 6),
    ('Agriculture and Farming', 7),
    ('Public Health', 8)
  ) AS careers(career, order_num)
WHERE slug = 'biology'
ON CONFLICT DO NOTHING;

-- Additional Mathematics Career Paths
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Engineering', 1),
    ('Data Science', 2),
    ('Actuarial Science', 3),
    ('Economics and Finance', 4),
    ('Computer Science', 5),
    ('Statistics', 6),
    ('Research', 7),
    ('Architecture', 8)
  ) AS careers(career, order_num)
WHERE slug = 'additional-mathematics'
ON CONFLICT DO NOTHING;

-- General Science Career Paths
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Science Education', 1),
    ('Laboratory Technology', 2),
    ('Environmental Management', 3),
    ('Science Communication', 4),
    ('Quality Assurance', 5),
    ('Health and Safety', 6),
    ('Research Assistant', 7),
    ('Science Policy', 8)
  ) AS careers(career, order_num)
WHERE slug = 'general-science'
ON CONFLICT DO NOTHING;

-- ============================================
-- ADD SKILLS FOR NEW CURRICULUM SUBJECTS
-- ============================================

-- Physics Skills
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Problem-solving and analytical thinking', 1),
    ('Mathematical modeling', 2),
    ('Experimental design and analysis', 3),
    ('Critical thinking and reasoning', 4),
    ('Technical writing and communication', 5),
    ('Laboratory skills', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'physics'
ON CONFLICT DO NOTHING;

-- Chemistry Skills
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Laboratory techniques and safety', 1),
    ('Analytical and quantitative skills', 2),
    ('Chemical equation balancing', 3),
    ('Research and investigation', 4),
    ('Data interpretation', 5),
    ('Scientific communication', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'chemistry'
ON CONFLICT DO NOTHING;

-- Biology Skills
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Scientific observation and recording', 1),
    ('Microscopy and laboratory skills', 2),
    ('Data collection and analysis', 3),
    ('Critical evaluation of evidence', 4),
    ('Understanding biological systems', 5),
    ('Environmental awareness', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'biology'
ON CONFLICT DO NOTHING;

-- Additional Mathematics Skills
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Advanced problem-solving', 1),
    ('Abstract thinking', 2),
    ('Mathematical reasoning', 3),
    ('Analytical skills', 4),
    ('Computational thinking', 5),
    ('Logical deduction', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'additional-mathematics'
ON CONFLICT DO NOTHING;

-- General Science Skills
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Scientific inquiry and investigation', 1),
    ('Basic laboratory skills', 2),
    ('Scientific literacy', 3),
    ('Evidence-based reasoning', 4),
    ('Environmental awareness', 5),
    ('Science communication', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'general-science'
ON CONFLICT DO NOTHING;

-- ============================================
-- VERIFICATION QUERY
-- ============================================
-- Run this to verify the new subjects were added:

SELECT slug, name, short_name, difficulty, display_order 
FROM subjects 
WHERE slug IN ('physics', 'chemistry', 'biology', 'additional-mathematics', 'general-science')
ORDER BY display_order;
