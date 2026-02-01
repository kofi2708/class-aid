-- ============================================
-- CLEANUP: Keep only specified subjects in New Curriculum
-- ============================================
-- This script deactivates any subjects that are NOT:
-- 1. Old Curriculum: core-mathematics, integrated-science, elective-physics, 
--    elective-biology, elective-chemistry, elective-mathematics
-- 2. New Curriculum (user specified): physics, chemistry, biology, 
--    additional-mathematics, general-science
-- ============================================

-- Deactivate all subjects that are not in the allowed list
UPDATE subjects
SET is_active = false
WHERE slug NOT IN (
  -- Old Curriculum subjects
  'core-mathematics',
  'integrated-science',
  'elective-physics',
  'elective-biology',
  'elective-chemistry',
  'elective-mathematics',
  -- New Curriculum subjects (user specified)
  'physics',
  'chemistry',
  'biology',
  'additional-mathematics',
  'general-science'
);

-- Verify: Show all active subjects
SELECT slug, name, difficulty, is_active 
FROM subjects 
WHERE is_active = true
ORDER BY display_order;
