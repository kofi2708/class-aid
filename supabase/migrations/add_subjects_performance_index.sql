-- Add composite index for optimizing the subjects query
-- This index will speed up the query that filters by is_active and orders by display_order

-- Drop the single column index if it exists (we'll replace it with a composite one)
DROP INDEX IF EXISTS idx_subjects_active;

-- Create composite index for better query performance
CREATE INDEX IF NOT EXISTS idx_subjects_active_display_order 
ON subjects(is_active, display_order) 
WHERE is_active = true;

-- This partial index will significantly improve the performance of:
-- SELECT ... FROM subjects WHERE is_active = true ORDER BY display_order
