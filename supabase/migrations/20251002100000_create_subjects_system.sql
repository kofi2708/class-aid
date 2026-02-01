/*
  # Create Subjects System for Subjects Tab

  1. New Tables
    - `subjects` - Main subject information (name, description, colors, difficulty)
    - `subject_topics` - Topics covered in each subject
    - `subject_career_paths` - Career paths for each subject
    - `subject_applications` - Industrial applications for each subject
    - `subject_skills` - Skills developed in each subject
    - `monthly_topics` - Monthly breakdown of topics with resources
  
  2. Security
    - Enable RLS on all tables
    - Public read access for authenticated users
    - Admin-only write access (managed manually via SQL Editor)
  
  3. Relationships
    - All tables reference subjects via subject_id
*/

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE, -- URL-friendly ID like 'elective-mathematics'
  name text NOT NULL,
  short_name text NOT NULL,
  icon_name text NOT NULL, -- Icon identifier (e.g., 'Calculator', 'Atom')
  color text NOT NULL, -- Hex color for the subject
  background_color text NOT NULL, -- Hex color with transparency
  description text NOT NULL,
  full_description text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('Core', 'Elective')),
  duration text NOT NULL DEFAULT '3 Years (SHS 1-3)',
  exam_format text,
  grading_system text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create subject_topics table
CREATE TABLE IF NOT EXISTS subject_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  topic_name text NOT NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create subject_career_paths table
CREATE TABLE IF NOT EXISTS subject_career_paths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  career_path text NOT NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create subject_applications table (industrial applications)
CREATE TABLE IF NOT EXISTS subject_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  application text NOT NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create subject_skills table
CREATE TABLE IF NOT EXISTS subject_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  skill text NOT NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create monthly_topics table
CREATE TABLE IF NOT EXISTS monthly_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  month text NOT NULL, -- e.g., 'October', 'November'
  topic_name text NOT NULL,
  resources text[] NOT NULL, -- Array of resource strings
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE subject_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE subject_career_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE subject_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE subject_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_topics ENABLE ROW LEVEL SECURITY;

-- RLS Policies (read-only for authenticated users)
CREATE POLICY "Anyone can view subjects"
  ON subjects FOR SELECT TO authenticated USING (is_active = true);

CREATE POLICY "Anyone can view subject topics"
  ON subject_topics FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone can view career paths"
  ON subject_career_paths FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone can view applications"
  ON subject_applications FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone can view skills"
  ON subject_skills FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone can view monthly topics"
  ON monthly_topics FOR SELECT TO authenticated USING (true);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_subjects_slug ON subjects(slug);
CREATE INDEX IF NOT EXISTS idx_subjects_difficulty ON subjects(difficulty);
CREATE INDEX IF NOT EXISTS idx_subjects_active ON subjects(is_active);
CREATE INDEX IF NOT EXISTS idx_subject_topics_subject ON subject_topics(subject_id);
CREATE INDEX IF NOT EXISTS idx_subject_careers_subject ON subject_career_paths(subject_id);
CREATE INDEX IF NOT EXISTS idx_subject_apps_subject ON subject_applications(subject_id);
CREATE INDEX IF NOT EXISTS idx_subject_skills_subject ON subject_skills(subject_id);
CREATE INDEX IF NOT EXISTS idx_monthly_topics_subject ON monthly_topics(subject_id);
CREATE INDEX IF NOT EXISTS idx_monthly_topics_month ON monthly_topics(month);

-- Create triggers for updated_at
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_subjects_updated_at') THEN
    CREATE TRIGGER update_subjects_updated_at 
      BEFORE UPDATE ON subjects
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_monthly_topics_updated_at') THEN
    CREATE TRIGGER update_monthly_topics_updated_at 
      BEFORE UPDATE ON monthly_topics
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Insert subjects data
INSERT INTO subjects (slug, name, short_name, icon_name, color, background_color, description, full_description, difficulty, exam_format, grading_system, display_order) VALUES
  (
    'elective-mathematics',
    'Elective Mathematics',
    'E-Math',
    'Calculator',
    '#22592d',
    '#22592d15',
    'Advanced mathematical concepts including calculus, statistics, and complex analysis',
    'Elective Mathematics is an advanced course designed for students who wish to pursue careers in engineering, technology, economics, or pure sciences. This comprehensive program covers sophisticated mathematical concepts that form the foundation for higher education in STEM fields.',
    'Elective',
    'Written examination with multiple-choice and essay questions',
    'A1-F9 grading scale based on WASSCE standards',
    4
  ),
  (
    'integrated-science',
    'Integrated Science',
    'I-Science',
    'Atom',
    '#34C759',
    '#34C75915',
    'Comprehensive science covering physics, chemistry, and biology fundamentals',
    'Integrated Science provides a comprehensive foundation in the natural sciences, combining physics, chemistry, and biology concepts. This course is essential for all students, offering a broad understanding of scientific principles and their applications in everyday life.',
    'Core',
    'Written examination with practical components',
    'A1-F9 grading scale based on WASSCE standards',
    2
  ),
  (
    'core-mathematics',
    'Core Mathematics',
    'C-Math',
    'Calculator',
    '#FF9500',
    '#FF950015',
    'Essential mathematical skills including algebra, geometry, and basic statistics',
    'Core Mathematics provides essential mathematical skills required for daily life and various career paths. This course focuses on practical applications of mathematics and builds a solid foundation for students who may not pursue advanced mathematical studies.',
    'Core',
    'Written examination with multiple-choice and essay questions',
    'A1-F9 grading scale based on WASSCE standards',
    1
  ),
  (
    'elective-biology',
    'Elective Biology',
    'E-Biology',
    'Dna',
    '#22592d',
    '#22592d15',
    'Advanced biological studies including genetics, ecology, and human physiology',
    'Elective Biology is an in-depth course for students interested in life sciences, medicine, and biotechnology. It covers advanced biological concepts and prepares students for careers in healthcare, research, and environmental sciences.',
    'Elective',
    'Written examination with practical components',
    'A1-F9 grading scale based on WASSCE standards',
    5
  ),
  (
    'elective-chemistry',
    'Elective Chemistry',
    'E-Chemistry',
    'FlaskConical',
    '#AF52DE',
    '#AF52DE15',
    'In-depth chemistry covering organic, inorganic, and physical chemistry',
    'Elective Chemistry provides comprehensive coverage of chemical principles, reactions, and applications. This course is ideal for students pursuing careers in pharmacy, chemical engineering, and research.',
    'Elective',
    'Written examination with practical components',
    'A1-F9 grading scale based on WASSCE standards',
    6
  ),
  (
    'elective-physics',
    'Elective Physics',
    'E-Physics',
    'Zap',
    '#FF3B30',
    '#FF3B3015',
    'Advanced physics including mechanics, thermodynamics, and modern physics',
    'Elective Physics offers an advanced study of physical phenomena, from classical mechanics to modern physics. This course prepares students for engineering, technology, and research careers.',
    'Elective',
    'Written examination with practical components',
    'A1-F9 grading scale based on WASSCE standards',
    7
  )
ON CONFLICT (slug) DO NOTHING;

-- Insert topics for Elective Mathematics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Advanced Algebra and Functions', 1),
    ('Calculus (Differentiation and Integration)', 2),
    ('Statistics and Probability', 3),
    ('Trigonometry and Complex Numbers', 4),
    ('Matrices and Determinants', 5),
    ('Sequences and Series', 6),
    ('Coordinate Geometry', 7),
    ('Mathematical Modeling', 8),
    ('Linear Programming', 9),
    ('Discrete Mathematics', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'elective-mathematics';

-- Insert career paths for Elective Mathematics
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Engineering (Civil, Mechanical, Electrical, Software)', 1),
    ('Data Science and Analytics', 2),
    ('Actuarial Science', 3),
    ('Economics and Finance', 4),
    ('Research and Academia', 5),
    ('Architecture', 6),
    ('Computer Science', 7),
    ('Quantitative Analysis', 8),
    ('Operations Research', 9),
    ('Mathematical Modeling', 10)
  ) AS careers(career, order_num)
WHERE slug = 'elective-mathematics';

-- Insert industrial applications for Elective Mathematics
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Aerospace: Flight trajectory calculations and aerodynamic modeling', 1),
    ('Finance: Risk assessment, portfolio optimization, and algorithmic trading', 2),
    ('Manufacturing: Quality control, optimization, and statistical process control', 3),
    ('Technology: Algorithm development, machine learning, and AI systems', 4),
    ('Construction: Structural analysis, load calculations, and project planning', 5),
    ('Healthcare: Medical imaging, drug dosage calculations, and epidemiological modeling', 6),
    ('Energy: Power grid optimization and renewable energy system design', 7),
    ('Transportation: Route optimization and traffic flow analysis', 8)
  ) AS apps(app, order_num)
WHERE slug = 'elective-mathematics';

-- Insert skills for Elective Mathematics
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Advanced problem-solving and analytical thinking', 1),
    ('Mathematical modeling and abstraction', 2),
    ('Statistical analysis and data interpretation', 3),
    ('Logical reasoning and proof construction', 4),
    ('Computer-aided mathematical computation', 5),
    ('Research methodology and scientific inquiry', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'elective-mathematics';

-- Insert monthly topics for Elective Mathematics (October)
INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Differential Calculus - Limits and Derivatives',
  ARRAY[
    'Textbook: "Advanced Mathematics for Senior High Schools" by K.A. Stroud - Chapter 8',
    'Past Questions: WASSCE Mathematics 2018-2022 (Questions 15-20)',
    'Reference: "Calculus Made Easy" by Silvanus P. Thompson',
    'Practice Worksheets: Differentiation Rules and Applications'
  ], 1
FROM subjects WHERE slug = 'elective-mathematics';

INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Statistical Analysis and Probability Distributions',
  ARRAY[
    'Textbook: "Statistics for Senior High Schools" by Murray R. Spiegel - Chapters 5-6',
    'Past Questions: WASSCE Mathematics 2019-2023 (Statistics Section)',
    'Reference: "Introduction to Probability and Statistics" by William Mendenhall',
    'Software: Excel/Google Sheets for statistical calculations'
  ], 2
FROM subjects WHERE slug = 'elective-mathematics';

-- Insert topics for Integrated Science
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects,
  (VALUES
    ('Scientific Method and Investigation', 1),
    ('Matter and Its Properties', 2),
    ('Energy and Its Forms', 3),
    ('Living Organisms and Life Processes', 4),
    ('Ecology and Environmental Science', 5),
    ('Human Body Systems', 6),
    ('Chemical Reactions and Equations', 7),
    ('Forces and Motion', 8),
    ('Waves and Sound', 9),
    ('Electricity and Magnetism', 10),
    ('Genetics and Heredity', 11),
    ('Earth and Space Science', 12)
  ) AS topics(topic, order_num)
WHERE slug = 'integrated-science';

-- Insert career paths for Integrated Science
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('General Medicine and Healthcare', 1),
    ('Environmental Science', 2),
    ('Science Education', 3),
    ('Laboratory Technology', 4),
    ('Public Health', 5),
    ('Agricultural Science', 6),
    ('Veterinary Science', 7),
    ('Science Communication', 8),
    ('Quality Assurance', 9),
    ('Environmental Consulting', 10)
  ) AS careers(career, order_num)
WHERE slug = 'integrated-science';

-- Insert industrial applications for Integrated Science
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Healthcare: Understanding disease mechanisms and treatment principles', 1),
    ('Agriculture: Soil science, plant biology, and sustainable farming practices', 2),
    ('Environmental: Pollution control, waste management, and conservation', 3),
    ('Food Industry: Food safety, preservation, and nutritional analysis', 4),
    ('Manufacturing: Material properties, chemical processes, and quality control', 5),
    ('Energy: Understanding renewable energy sources and efficiency', 6),
    ('Water Treatment: Purification processes and quality monitoring', 7),
    ('Pharmaceuticals: Drug development and testing procedures', 8)
  ) AS apps(app, order_num)
WHERE slug = 'integrated-science';

-- Insert skills for Integrated Science
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Scientific observation and data collection', 1),
    ('Experimental design and methodology', 2),
    ('Critical thinking and hypothesis testing', 3),
    ('Laboratory safety and techniques', 4),
    ('Environmental awareness and sustainability', 5),
    ('Health and safety consciousness', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'integrated-science';

-- Insert monthly topics for Integrated Science (October)
INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Ecosystem Dynamics and Environmental Balance',
  ARRAY[
    'Textbook: "Integrated Science for Senior High Schools" by Evans et al. - Chapter 12',
    'Past Questions: WASSCE Integrated Science 2018-2022 (Ecology Section)',
    'Reference: "Environmental Science: A Global Concern" by William Cunningham',
    'Field Guide: "Ghana''s Ecosystems and Biodiversity" - Ministry of Environment'
  ], 1
FROM subjects WHERE slug = 'integrated-science';

INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Chemical Reactions and Energy Changes',
  ARRAY[
    'Textbook: "New School Chemistry" by Ababio - Chapters 8-9',
    'Past Questions: WASSCE Integrated Science 2019-2023 (Chemistry Section)',
    'Laboratory Manual: "Basic Chemistry Experiments for SHS"',
    'Reference: "Chemistry: The Central Science" by Brown, LeMay & Bursten'
  ], 2
FROM subjects WHERE slug = 'integrated-science';

-- Note: Add similar INSERT statements for other subjects (Core Mathematics, Elective Biology, Elective Chemistry, Elective Physics)
-- This is a sample migration showing the structure. You can add more data as needed.
