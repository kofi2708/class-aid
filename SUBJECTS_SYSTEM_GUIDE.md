## 📚 Subjects System - Database Guide

### Overview
This guide explains how to manage subjects data in your database using the new subjects system.

---

## 🗂️ Database Tables

### 1. **subjects** - Main subject information
Stores core details about each subject including name, colors, difficulty level, descriptions.

### 2. **subject_topics** - Topics covered
Lists all topics that will be taught in each subject.

### 3. **subject_career_paths** - Career opportunities
Shows students what careers they can pursue with this subject.

### 4. **subject_applications** - Real-world applications
Explains how the subject is used in various industries.

### 5. **subject_skills** - Skills developed
Lists the skills students will gain from studying this subject.

### 6. **monthly_topics** - Monthly curriculum breakdown
Details what specific topics are taught each month with recommended resources.

---

## 🚀 Quick Start

### Step 1: Run the Migration
1. Open Supabase SQL Editor
2. Copy the entire content from: `supabase/migrations/20251002100000_create_subjects_system.sql`
3. Click **Run**
4. Tables will be created with sample data for 2 subjects (Elective Math & Integrated Science)

### Step 2: Add Remaining Subjects Data
The migration includes complete data for **Elective Mathematics** and **Integrated Science** as examples. You need to add data for the other 4 subjects.

---

## 📝 How to Add Complete Subject Data

### Template for Adding a New Subject

```sql
-- 1. Add the subject
INSERT INTO subjects (slug, name, short_name, icon_name, color, background_color, description, full_description, difficulty, exam_format, grading_system, display_order) VALUES
  (
    'subject-slug',  -- URL-friendly ID
    'Subject Name',
    'Short Name',
    'IconName',  -- Calculator, Atom, FlaskConical, Dna, Zap, Microscope
    '#HEXCOLOR',
    '#HEXCOLOR15',  -- Same hex with transparency
    'Brief description (one line)',
    'Full detailed description (paragraph)',
    'Core' or 'Elective',
    'Exam format description',
    'A1-F9 grading scale based on WASSCE standards',
    1  -- Display order
  );

-- 2. Add topics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects,
  (VALUES
    ('Topic 1', 1),
    ('Topic 2', 2),
    ('Topic 3', 3)
    -- Add more topics...
  ) AS topics(topic, order_num)
WHERE slug = 'subject-slug';

-- 3. Add career paths
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Career Path 1', 1),
    ('Career Path 2', 2)
    -- Add more careers...
  ) AS careers(career, order_num)
WHERE slug = 'subject-slug';

-- 4. Add industrial applications
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Industry: Application description', 1),
    ('Industry: Application description', 2)
    -- Add more applications...
  ) AS apps(app, order_num)
WHERE slug = 'subject-slug';

-- 5. Add skills
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Skill 1', 1),
    ('Skill 2', 2)
    -- Add more skills...
  ) AS skills(skill, order_num)
WHERE slug = 'subject-slug';

-- 6. Add monthly topics (for each month)
INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Topic Name',
  ARRAY[
    'Resource 1: Description',
    'Resource 2: Description',
    'Resource 3: Description'
  ], 1
FROM subjects WHERE slug = 'subject-slug';
```

---

## 🎯 Example: Adding Core Mathematics Data

```sql
-- Topics for Core Mathematics
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, topic, order_num FROM subjects,
  (VALUES
    ('Number Systems and Operations', 1),
    ('Algebra and Equations', 2),
    ('Geometry and Mensuration', 3),
    ('Trigonometry Basics', 4),
    ('Statistics and Graphs', 5),
    ('Financial Mathematics', 6),
    ('Sets and Logic', 7),
    ('Ratios and Proportions', 8),
    ('Percentages and Applications', 9),
    ('Measurement and Estimation', 10)
  ) AS topics(topic, order_num)
WHERE slug = 'core-mathematics';

-- Career Paths for Core Mathematics
INSERT INTO subject_career_paths (subject_id, career_path, display_order)
SELECT id, career, order_num FROM subjects,
  (VALUES
    ('Business and Commerce', 1),
    ('Accounting and Finance', 2),
    ('Banking and Insurance', 3),
    ('Education and Teaching', 4),
    ('Administration and Management', 5),
    ('Sales and Marketing', 6),
    ('Entrepreneurship', 7),
    ('Public Service', 8)
  ) AS careers(career, order_num)
WHERE slug = 'core-mathematics';

-- Industrial Applications for Core Mathematics
INSERT INTO subject_applications (subject_id, application, display_order)
SELECT id, app, order_num FROM subjects,
  (VALUES
    ('Retail: Sales calculations, inventory management, and profit analysis', 1),
    ('Banking: Interest calculations, loan processing, and financial planning', 2),
    ('Construction: Measurements, material estimation, and cost calculations', 3),
    ('Business: Budgeting, accounting, and financial record keeping', 4),
    ('Healthcare: Dosage calculations and patient statistics', 5),
    ('Agriculture: Crop yield calculations and fertilizer measurements', 6),
    ('Transportation: Distance, time, and fuel calculations', 7),
    ('Manufacturing: Quality control and production statistics', 8)
  ) AS apps(app, order_num)
WHERE slug = 'core-mathematics';

-- Skills for Core Mathematics
INSERT INTO subject_skills (subject_id, skill, display_order)
SELECT id, skill, order_num FROM subjects,
  (VALUES
    ('Practical problem-solving in daily life', 1),
    ('Financial literacy and money management', 2),
    ('Data interpretation and basic statistics', 3),
    ('Logical thinking and reasoning', 4),
    ('Measurement and estimation skills', 5),
    ('Calculator proficiency', 6)
  ) AS skills(skill, order_num)
WHERE slug = 'core-mathematics';

-- Monthly Topics for Core Mathematics (October)
INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Financial Mathematics - Simple and Compound Interest',
  ARRAY[
    'Textbook: "Core Mathematics for Senior High Schools" by Deku & Deku - Chapter 7',
    'Past Questions: WASSCE Core Mathematics 2018-2022 (Financial Math Section)',
    'Reference: "Mathematics of Finance" by Petr Zima',
    'Calculator Guide: Using scientific calculator for financial calculations'
  ], 1
FROM subjects WHERE slug = 'core-mathematics';

INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'October', 'Statistics and Data Interpretation',
  ARRAY[
    'Textbook: "Core Mathematics for Senior High Schools" by Deku & Deku - Chapter 9',
    'Past Questions: WASSCE Core Mathematics 2019-2023 (Statistics Section)',
    'Reference: "Basic Statistics for Senior High Schools"',
    'Practice: Real-world data collection and analysis exercises'
  ], 2
FROM subjects WHERE slug = 'core-mathematics';
```

---

## 🔧 Common Management Queries

### View All Subjects
```sql
SELECT slug, name, difficulty, display_order 
FROM subjects 
ORDER BY display_order;
```

### View Topics for a Subject
```sql
SELECT st.topic_name, st.display_order
FROM subject_topics st
JOIN subjects s ON st.subject_id = s.id
WHERE s.slug = 'elective-mathematics'
ORDER BY st.display_order;
```

### View Monthly Topics for October
```sql
SELECT s.name, mt.topic_name, mt.resources
FROM monthly_topics mt
JOIN subjects s ON mt.subject_id = s.id
WHERE mt.month = 'October'
ORDER BY s.display_order, mt.display_order;
```

### Add a New Topic to Existing Subject
```sql
INSERT INTO subject_topics (subject_id, topic_name, display_order)
SELECT id, 'New Topic Name', 11
FROM subjects WHERE slug = 'elective-mathematics';
```

### Update Subject Description
```sql
UPDATE subjects
SET description = 'New description here'
WHERE slug = 'subject-slug';
```

### Delete a Topic
```sql
DELETE FROM subject_topics
WHERE subject_id = (SELECT id FROM subjects WHERE slug = 'subject-slug')
AND topic_name = 'Topic to Delete';
```

---

## 📅 Adding Monthly Topics for All Months

You can add topics for different months throughout the year:

```sql
-- November topics
INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'November', 'Topic Name for November',
  ARRAY[
    'Resource 1',
    'Resource 2'
  ], 1
FROM subjects WHERE slug = 'subject-slug';

-- December topics
INSERT INTO monthly_topics (subject_id, month, topic_name, resources, display_order)
SELECT id, 'December', 'Topic Name for December',
  ARRAY[
    'Resource 1',
    'Resource 2'
  ], 1
FROM subjects WHERE slug = 'subject-slug';
```

---

## 🎨 Available Icons

When adding subjects, use these icon names:
- `Calculator` - For mathematics subjects
- `Atom` - For general science
- `FlaskConical` - For chemistry
- `Dna` - For biology
- `Zap` - For physics
- `Microscope` - For lab sciences
- `BookOpen` - For general subjects
- `GraduationCap` - For academic subjects

---

## 🎯 Next Steps

1. ✅ Run the migration to create tables
2. ✅ Review the sample data for Elective Math & Integrated Science
3. ⏳ Add complete data for Core Mathematics (use example above)
4. ⏳ Add data for Elective Biology, Chemistry, and Physics
5. ⏳ Add monthly topics for all months (Sept - July)
6. ⏳ Update the React Native app to fetch from database

---

## 💡 Tips

- **Display Order**: Controls the order subjects appear in the app (lower numbers appear first)
- **Slug**: Must be unique and URL-friendly (no spaces, lowercase, use hyphens)
- **Colors**: Use hex colors with transparency for backgrounds (#RRGGBBAA format, where AA is transparency)
- **Resources**: Use clear, specific references so students know exactly what to study
- **Keep it Updated**: Regularly update monthly topics to match the current academic calendar

---

## 🚨 Important Notes

- Always use the subject `slug` to reference subjects in queries, not the `id`
- The `display_order` field controls the order items appear (1 = first, 2 = second, etc.)
- Resources in monthly topics are stored as PostgreSQL arrays
- All related data (topics, careers, etc.) will be automatically deleted if you delete a subject (CASCADE)

---

## 📞 Need Help?

If you encounter issues:
1. Check that the subject exists: `SELECT * FROM subjects WHERE slug = 'your-slug';`
2. Verify foreign key references are correct
3. Make sure display_order values are unique for better organization
4. Check that icon_name matches available Lucide React Native icons

Happy subject management! 📚🎓
