/*
  # Add Ghana Education Service New Curriculum Subjects

  1. New Subjects Added
    - Computing (ICT/Computer Science)
    - Career Technology (Technical Skills)
    - French (Foreign Language)
    - Visual Arts (Creative Arts)
    - Business Management (Commerce)
    - Agricultural Science (Practical Agriculture)
    - Home Economics (Family & Consumer Science)
  
  2. Features
    - Full subject details with topics, career paths, and applications
    - Monthly curriculum breakdown
    - Skills development tracking
*/

-- Insert new curriculum subjects
INSERT INTO subjects (slug, name, short_name, icon_name, color, background_color, description, full_description, difficulty, exam_format, grading_system, display_order) VALUES
  (
    'computing',
    'Computing',
    'Computing',
    'Zap',
    '#007AFF',
    '#007AFF15',
    'Computer science fundamentals, programming, and digital literacy',
    'Computing is a modern subject that introduces students to computer science principles, programming concepts, and digital technologies. This course prepares students for careers in technology and equips them with essential digital skills for the 21st century.',
    'Elective',
    'Written examination with practical components',
    'A1-F9 grading scale based on WASSCE standards',
    8
  ),
  (
    'career-technology',
    'Career Technology',
    'Career Tech',
    'Settings',
    '#FF9500',
    '#FF950015',
    'Practical technical skills including woodwork, metalwork, and electronics',
    'Career Technology provides hands-on training in various technical fields, preparing students for vocational careers and entrepreneurship. This practical course covers woodwork, metalwork, electronics, and other technical skills essential for the modern workforce.',
    'Elective',
    'Practical examination with theory components',
    'A1-F9 grading scale based on WASSCE standards',
    9
  ),
  (
    'french',
    'French',
    'French',
    'BookOpen',
    '#FF2D55',
    '#FF2D5515',
    'French language and francophone culture studies',
    'French is a foreign language course that develops communication skills in one of the world''s most widely spoken languages. Students learn French grammar, vocabulary, and cultural aspects of francophone countries, opening opportunities for international communication and careers.',
    'Elective',
    'Written and oral examination',
    'A1-F9 grading scale based on WASSCE standards',
    10
  ),
  (
    'visual-arts',
    'Visual Arts',
    'V-Arts',
    'Palette',
    '#AF52DE',
    '#AF52DE15',
    'Creative arts including drawing, painting, sculpture, and design',
    'Visual Arts nurtures creativity and artistic expression through various media including drawing, painting, sculpture, and graphic design. This course develops aesthetic appreciation and prepares students for careers in the creative industries.',
    'Elective',
    'Practical examination with portfolio assessment',
    'A1-F9 grading scale based on WASSCE standards',
    11
  ),
  (
    'business-management',
    'Business Management',
    'Business',
    'Briefcase',
    '#34C759',
    '#34C75915',
    'Business principles, entrepreneurship, and management fundamentals',
    'Business Management introduces students to business concepts, entrepreneurship, and management principles. This course prepares students for business careers and equips them with skills to start and manage their own enterprises.',
    'Elective',
    'Written examination with case studies',
    'A1-F9 grading scale based on WASSCE standards',
    12
  ),
  (
    'agricultural-science',
    'Agricultural Science',
    'Agric Sci',
    'Microscope',
    '#32D74B',
    '#32D74B15',
    'Modern agricultural practices, crop production, and animal husbandry',
    'Agricultural Science combines theoretical knowledge with practical farming skills. Students learn about crop cultivation, animal husbandry, soil science, and sustainable agricultural practices, preparing them for careers in agriculture and agribusiness.',
    'Elective',
    'Written examination with practical components',
    'A1-F9 grading scale based on WASSCE standards',
    13
  ),
  (
    'home-economics',
    'Home Economics',
    'Home Econ',
    'Home',
    '#FF9500',
    '#FF950015',
    'Food and nutrition, textiles, and family resource management',
    'Home Economics teaches essential life skills including food preparation, nutrition, textiles, and family resource management. This practical course prepares students for careers in hospitality, fashion, and family services while developing valuable everyday life skills.',
    'Elective',
    'Written and practical examination',
    'A1-F9 grading scale based on WASSCE standards',
    14
  )
ON CONFLICT (slug) DO NOTHING;

-- Insert topics for Computing
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Introduction to Computer Systems', 1),
    ('Programming Fundamentals (Python/JavaScript)', 2),
    ('Database Management Systems', 3),
    ('Web Development (HTML, CSS, JavaScript)', 4),
    ('Computer Networks and Internet', 5),
    ('Cybersecurity and Digital Safety', 6),
    ('Software Development Life Cycle', 7),
    ('Data Structures and Algorithms', 8),
    ('Mobile App Development', 9),
    ('Artificial Intelligence and Machine Learning Basics', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'computing';

-- Insert career paths for Computing
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Software Developer/Engineer', 1),
    ('Web Developer', 2),
    ('Mobile App Developer', 3),
    ('Data Scientist/Analyst', 4),
    ('Cybersecurity Specialist', 5),
    ('Database Administrator', 6),
    ('Network Engineer', 7),
    ('IT Support Specialist', 8),
    ('UI/UX Designer', 9),
    ('DevOps Engineer', 10)
  ) AS careers(career, order_num)
WHERE slug = 'computing';

-- Insert industrial applications for Computing
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Banking: Online banking systems, mobile payment apps, and fraud detection', 1),
    ('Healthcare: Electronic health records, telemedicine platforms, and medical imaging', 2),
    ('E-commerce: Online shopping platforms, inventory management, and payment processing', 3),
    ('Education: Learning management systems, online courses, and educational apps', 4),
    ('Transportation: GPS navigation, ride-sharing apps, and logistics management', 5),
    ('Entertainment: Streaming services, gaming platforms, and social media', 6),
    ('Agriculture: Farm management software, precision agriculture, and crop monitoring', 7),
    ('Government: E-governance systems, digital ID systems, and public service portals', 8)
  ) AS apps(app, order_num)
WHERE slug = 'computing';

-- Insert skills for Computing
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Programming and coding proficiency', 1),
    ('Problem-solving and logical thinking', 2),
    ('Digital literacy and technology adaptation', 3),
    ('Collaboration and teamwork in tech projects', 4),
    ('Critical thinking and debugging skills', 5),
    ('Creativity and innovation in software design', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'computing';

-- Insert topics for Career Technology
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Workshop Safety and Tools', 1),
    ('Woodwork and Carpentry', 2),
    ('Metalwork and Welding', 3),
    ('Electronics and Electrical Installation', 4),
    ('Technical Drawing and Design', 5),
    ('Plumbing and Pipefitting', 6),
    ('Auto Mechanics Basics', 7),
    ('Building Construction', 8),
    ('Entrepreneurship and Business Skills', 9),
    ('Project Planning and Execution', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'career-technology';

-- Insert career paths for Career Technology
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Electrician', 1),
    ('Carpenter/Joiner', 2),
    ('Welder/Metal Fabricator', 3),
    ('Plumber', 4),
    ('Auto Mechanic', 5),
    ('Building Constructor', 6),
    ('Electronics Technician', 7),
    ('HVAC Technician', 8),
    ('Technical Entrepreneur', 9),
    ('Workshop Manager', 10)
  ) AS careers(career, order_num)
WHERE slug = 'career-technology';

-- Insert industrial applications for Career Technology
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Construction: Building homes, commercial structures, and infrastructure', 1),
    ('Manufacturing: Metal fabrication, furniture production, and assembly', 2),
    ('Automotive: Vehicle maintenance, repair, and customization', 3),
    ('Electrical: Wiring installations, power systems, and lighting solutions', 4),
    ('Plumbing: Water supply systems, drainage, and sanitation', 5),
    ('Maintenance: Equipment repair and facility maintenance services', 6)
  ) AS apps(app, order_num)
WHERE slug = 'career-technology';

-- Insert skills for Career Technology
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Practical hands-on technical skills', 1),
    ('Safety consciousness and workshop discipline', 2),
    ('Tool usage and maintenance', 3),
    ('Problem-solving and troubleshooting', 4),
    ('Entrepreneurial mindset', 5),
    ('Project management and planning', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'career-technology';

-- Insert topics for French
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('French Grammar and Sentence Structure', 1),
    ('Vocabulary Building and Conversation', 2),
    ('Reading Comprehension', 3),
    ('French Composition and Writing', 4),
    ('Oral Communication and Pronunciation', 5),
    ('French Literature and Culture', 6),
    ('Francophone Countries and Civilizations', 7),
    ('Business French', 8),
    ('French for Tourism and Hospitality', 9),
    ('Translation Skills', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'french';

-- Insert career paths for French
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Translator/Interpreter', 1),
    ('French Teacher/Educator', 2),
    ('Diplomat/Foreign Service Officer', 3),
    ('International Business Professional', 4),
    ('Tourism and Hospitality Manager', 5),
    ('Content Writer/Editor', 6),
    ('International Relations Specialist', 7),
    ('Flight Attendant/Travel Coordinator', 8),
    ('NGO Worker in Francophone Countries', 9),
    ('Cultural Ambassador', 10)
  ) AS careers(career, order_num)
WHERE slug = 'french';

-- Insert industrial applications for French
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('International Trade: Communication with francophone business partners', 1),
    ('Diplomacy: Ghana-France and ECOWAS relations', 2),
    ('Tourism: Serving French-speaking tourists in Ghana', 3),
    ('Publishing: Translation and localization services', 4),
    ('Education: Teaching French in schools and institutions', 5),
    ('NGOs: Working in francophone African countries', 6)
  ) AS apps(app, order_num)
WHERE slug = 'french';

-- Insert skills for French
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Multilingual communication', 1),
    ('Cultural awareness and sensitivity', 2),
    ('Listening and comprehension skills', 3),
    ('Written and oral expression', 4),
    ('Interpersonal communication', 5),
    ('Critical thinking in foreign language', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'french';

-- Insert topics for Visual Arts
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Drawing Fundamentals', 1),
    ('Painting Techniques', 2),
    ('Sculpture and 3D Art', 3),
    ('Graphic Design', 4),
    ('Textile Design and Batik', 5),
    ('Photography and Digital Art', 6),
    ('Art History and Appreciation', 7),
    ('Ghanaian Traditional Art', 8),
    ('Printmaking', 9),
    ('Portfolio Development', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'visual-arts';

-- Insert career paths for Visual Arts
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Graphic Designer', 1),
    ('Fine Artist/Painter', 2),
    ('Illustrator', 3),
    ('Photographer', 4),
    ('Art Teacher/Educator', 5),
    ('Fashion Designer', 6),
    ('Interior Designer', 7),
    ('Animation Artist', 8),
    ('Museum Curator', 9),
    ('Art Director', 10)
  ) AS careers(career, order_num)
WHERE slug = 'visual-arts';

-- Insert industrial applications for Visual Arts
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Advertising: Creating visual campaigns and brand identities', 1),
    ('Media: Designing graphics for TV, print, and digital media', 2),
    ('Fashion: Textile design and clothing illustration', 3),
    ('Publishing: Book covers, illustrations, and layout design', 4),
    ('Architecture: Rendering and visualization of buildings', 5),
    ('Gaming: Character design and environment art', 6),
    ('Tourism: Cultural art exhibitions and craft markets', 7)
  ) AS apps(app, order_num)
WHERE slug = 'visual-arts';

-- Insert skills for Visual Arts
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Creativity and artistic expression', 1),
    ('Visual communication skills', 2),
    ('Attention to detail and aesthetics', 3),
    ('Digital design proficiency', 4),
    ('Cultural appreciation', 5),
    ('Critical thinking and interpretation', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'visual-arts';

-- Insert topics for Business Management
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Introduction to Business', 1),
    ('Entrepreneurship and Business Planning', 2),
    ('Marketing and Sales', 3),
    ('Accounting and Financial Management', 4),
    ('Human Resource Management', 5),
    ('Business Communication', 6),
    ('Operations Management', 7),
    ('Business Law and Ethics', 8),
    ('E-commerce and Digital Business', 9),
    ('Project Management', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'business-management';

-- Insert career paths for Business Management
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Entrepreneur/Business Owner', 1),
    ('Business Manager/Administrator', 2),
    ('Marketing Manager', 3),
    ('Sales Executive', 4),
    ('Accountant/Auditor', 5),
    ('Human Resource Manager', 6),
    ('Financial Analyst', 7),
    ('Business Consultant', 8),
    ('Operations Manager', 9),
    ('Retail Manager', 10)
  ) AS careers(career, order_num)
WHERE slug = 'business-management';

-- Insert industrial applications for Business Management
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Retail: Store management, inventory control, and customer service', 1),
    ('Banking: Financial services, customer relations, and branch management', 2),
    ('Manufacturing: Production planning, quality control, and supply chain', 3),
    ('Hospitality: Hotel management, event planning, and tourism services', 4),
    ('Real Estate: Property management and sales', 5),
    ('Consulting: Business advisory and strategy development', 6)
  ) AS apps(app, order_num)
WHERE slug = 'business-management';

-- Insert skills for Business Management
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Leadership and management skills', 1),
    ('Financial literacy and planning', 2),
    ('Communication and negotiation', 3),
    ('Strategic thinking and planning', 4),
    ('Problem-solving and decision-making', 5),
    ('Entrepreneurial mindset', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'business-management';

-- Insert topics for Agricultural Science
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Introduction to Agriculture', 1),
    ('Soil Science and Management', 2),
    ('Crop Production and Management', 3),
    ('Animal Production and Husbandry', 4),
    ('Agricultural Economics', 5),
    ('Farm Management', 6),
    ('Agricultural Mechanization', 7),
    ('Pest and Disease Management', 8),
    ('Sustainable Agriculture', 9),
    ('Agribusiness and Marketing', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'agricultural-science';

-- Insert career paths for Agricultural Science
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Agricultural Officer/Extension Officer', 1),
    ('Farm Manager', 2),
    ('Agronomist', 3),
    ('Livestock Manager', 4),
    ('Agricultural Economist', 5),
    ('Agribusiness Entrepreneur', 6),
    ('Food Processing Specialist', 7),
    ('Agricultural Educator', 8),
    ('Horticulturist', 9),
    ('Agricultural Research Scientist', 10)
  ) AS careers(career, order_num)
WHERE slug = 'agricultural-science';

-- Insert industrial applications for Agricultural Science
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Food Production: Crop cultivation and livestock farming for food security', 1),
    ('Agribusiness: Commercial farming, processing, and marketing', 2),
    ('Export: Cocoa, cashew, and other cash crops for international trade', 3),
    ('Food Processing: Value addition and preservation', 4),
    ('Veterinary Services: Animal health and production', 5),
    ('Agricultural Input Supply: Seeds, fertilizers, and equipment', 6)
  ) AS apps(app, order_num)
WHERE slug = 'agricultural-science';

-- Insert skills for Agricultural Science
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Practical farming skills', 1),
    ('Environmental sustainability awareness', 2),
    ('Business and entrepreneurial skills', 3),
    ('Scientific observation and analysis', 4),
    ('Resource management', 5),
    ('Problem-solving in agricultural contexts', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'agricultural-science';

-- Insert topics for Home Economics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects, 
  (VALUES 
    ('Food and Nutrition', 1),
    ('Meal Planning and Preparation', 2),
    ('Textiles and Clothing', 3),
    ('Sewing and Garment Construction', 4),
    ('Family Resource Management', 5),
    ('Child Development and Care', 6),
    ('Home Management', 7),
    ('Entrepreneurship in Home Economics', 8),
    ('Food Preservation and Storage', 9),
    ('Consumer Education', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'home-economics';

-- Insert career paths for Home Economics
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Chef/Caterer', 1),
    ('Nutritionist/Dietitian', 2),
    ('Fashion Designer', 3),
    ('Home Economics Teacher', 4),
    ('Hotel and Restaurant Manager', 5),
    ('Food Scientist', 6),
    ('Interior Decorator', 7),
    ('Child Care Specialist', 8),
    ('Fashion Entrepreneur', 9),
    ('Hospitality Manager', 10)
  ) AS careers(career, order_num)
WHERE slug = 'home-economics';

-- Insert industrial applications for Home Economics
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Hospitality: Hotel catering, event catering, and restaurant services', 1),
    ('Fashion: Clothing design, tailoring, and fashion merchandising', 2),
    ('Food Industry: Food production, quality control, and product development', 3),
    ('Healthcare: Nutrition counseling and dietary planning', 4),
    ('Education: Teaching home economics and family life education', 5),
    ('Childcare: Daycare centers and child development services', 6)
  ) AS apps(app, order_num)
WHERE slug = 'home-economics';

-- Insert skills for Home Economics
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Practical life skills for daily living', 1),
    ('Nutrition and health awareness', 2),
    ('Creativity in food and fashion', 3),
    ('Resource management and budgeting', 4),
    ('Family and interpersonal relations', 5),
    ('Entrepreneurial skills in home-based businesses', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'home-economics';

-- Add monthly topics for Computing (October)
INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Introduction to Python Programming',
  ARRAY[
    'Textbook: "Python Programming for Beginners" by John Elder',
    'Online Platform: codecademy.com/learn/learn-python-3',
    'Practice: HackerRank Python Challenges',
    'Project: Create a simple calculator program'
  ], 1
FROM subjects WHERE slug = 'computing';

INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Web Development Basics - HTML & CSS',
  ARRAY[
    'Tutorial: w3schools.com HTML & CSS sections',
    'Project: Build a personal portfolio website',
    'Reference: "HTML and CSS: Design and Build Websites" by Jon Duckett',
    'Practice: freeCodeCamp responsive web design certification'
  ], 2
FROM subjects WHERE slug = 'computing';

-- Add monthly topics for Career Technology (October)
INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Workshop Safety and Basic Hand Tools',
  ARRAY[
    'Manual: "Workshop Safety Guidelines" - Ghana Education Service',
    'Practical: Hands-on tool identification and usage',
    'Video: Safety equipment demonstration',
    'Assessment: Tool usage proficiency test'
  ], 1
FROM subjects WHERE slug = 'career-technology';

INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Basic Woodworking Joints and Techniques',
  ARRAY[
    'Textbook: "Woodwork for Secondary Schools" Chapter 3-4',
    'Practical: Create simple joints (butt, lap, mortise)',
    'Project: Build a simple wooden stool',
    'Reference: Traditional Ghanaian woodworking methods'
  ], 2
FROM subjects WHERE slug = 'career-technology';
