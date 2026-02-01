-- Apply Class Management Schema
-- This script adds class-based data segregation to the existing database

-- Create classes table
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    capacity INTEGER DEFAULT 50,
    current_students INTEGER DEFAULT 0,
    is_full BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create class_teachers table
CREATE TABLE IF NOT EXISTS public.class_teachers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject VARCHAR(100) NOT NULL,
    is_class_teacher BOOLEAN DEFAULT false,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(class_id, teacher_id, subject)
);

-- Create class_schedules table
CREATE TABLE IF NOT EXISTS public.class_schedules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    subject VARCHAR(100) NOT NULL,
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    day_of_week VARCHAR(20) NOT NULL CHECK (day_of_week IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_recurring BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create class_whatsapp_groups table
CREATE TABLE IF NOT EXISTS public.class_whatsapp_groups (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    group_name VARCHAR(100) NOT NULL,
    group_link TEXT NOT NULL,
    group_type VARCHAR(20) DEFAULT 'general' CHECK (group_type IN ('general', 'subject_specific', 'announcements')),
    subject VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Add class_id to profiles table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'class_id') THEN
        ALTER TABLE public.profiles ADD COLUMN class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_class_teachers_class_id ON public.class_teachers(class_id);
CREATE INDEX IF NOT EXISTS idx_class_teachers_teacher_id ON public.class_teachers(teacher_id);
CREATE INDEX IF NOT EXISTS idx_class_schedules_class_id ON public.class_schedules(class_id);
CREATE INDEX IF NOT EXISTS idx_class_schedules_day_time ON public.class_schedules(day_of_week, start_time);
CREATE INDEX IF NOT EXISTS idx_class_whatsapp_groups_class_id ON public.class_whatsapp_groups(class_id);
CREATE INDEX IF NOT EXISTS idx_profiles_class_id ON public.profiles(class_id);

-- Enable RLS on all class-related tables
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_whatsapp_groups ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Users can view active classes" ON public.classes;
DROP POLICY IF EXISTS "Users can view teachers in their class" ON public.class_teachers;
DROP POLICY IF EXISTS "Users can view schedules for their class" ON public.class_schedules;
DROP POLICY IF EXISTS "Users can view WhatsApp groups for their class" ON public.class_whatsapp_groups;
DROP POLICY IF EXISTS "Teachers can manage their classes" ON public.class_teachers;
DROP POLICY IF EXISTS "Teachers can manage schedules for their classes" ON public.class_schedules;

-- RLS Policies for classes table
CREATE POLICY "Users can view active classes" ON public.classes
    FOR SELECT USING (is_active = true);

-- RLS Policies for class_teachers table
CREATE POLICY "Users can view teachers in their class" ON public.class_teachers
    FOR SELECT USING (
        class_id IN (
            SELECT class_id FROM public.profiles 
            WHERE user_id = auth.uid() AND class_id IS NOT NULL
        )
    );

-- RLS Policies for class_schedules table
CREATE POLICY "Users can view schedules for their class" ON public.class_schedules
    FOR SELECT USING (
        class_id IN (
            SELECT class_id FROM public.profiles 
            WHERE user_id = auth.uid() AND class_id IS NOT NULL
        )
    );

-- RLS Policies for class_whatsapp_groups table
CREATE POLICY "Users can view WhatsApp groups for their class" ON public.class_whatsapp_groups
    FOR SELECT USING (
        class_id IN (
            SELECT class_id FROM public.profiles 
            WHERE user_id = auth.uid() AND class_id IS NOT NULL
        )
    );

-- Teachers can manage their assigned classes
CREATE POLICY "Teachers can manage their classes" ON public.class_teachers
    FOR ALL USING (teacher_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Teachers can manage schedules for their classes" ON public.class_schedules
    FOR ALL USING (
        teacher_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid())
        OR class_id IN (
            SELECT class_id FROM public.class_teachers 
            WHERE teacher_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid())
        )
    );

-- Insert sample classes (only if they don't exist)
DO $$
BEGIN
    -- Check if sample classes already exist
    IF NOT EXISTS (SELECT 1 FROM public.classes WHERE name = 'Class 1') THEN
        INSERT INTO public.classes (name, description, capacity, current_students, is_full) VALUES
            ('Class 1', 'General class for students', 50, 0, false),
            ('Class 2', 'General class for students', 50, 0, false),
            ('Class 3', 'General class for students', 50, 0, false),
            ('Class 4', 'General class for students', 50, 0, false),
            ('Class 5', 'General class for students', 50, 0, false);
    END IF;
END $$;

-- Update function for classes table
CREATE OR REPLACE FUNCTION public.handle_updated_at_classes()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at on classes table
DROP TRIGGER IF EXISTS set_updated_at_classes ON public.classes;
CREATE TRIGGER set_updated_at_classes
    BEFORE UPDATE ON public.classes
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at_classes();

-- Function to update class student count and full status
CREATE OR REPLACE FUNCTION public.update_class_student_count()
RETURNS TRIGGER AS $$
BEGIN
    -- Update the class student count and full status
    IF TG_OP = 'INSERT' AND NEW.class_id IS NOT NULL THEN
        -- Student joined a class
        UPDATE public.classes 
        SET 
            current_students = current_students + 1,
            is_full = (current_students + 1) >= capacity,
            updated_at = timezone('utc'::text, now())
        WHERE id = NEW.class_id;
        
    ELSIF TG_OP = 'DELETE' AND OLD.class_id IS NOT NULL THEN
        -- Student left a class
        UPDATE public.classes 
        SET 
            current_students = GREATEST(current_students - 1, 0),
            is_full = (current_students - 1) >= capacity,
            updated_at = timezone('utc'::text, now())
        WHERE id = OLD.class_id;
        
    ELSIF TG_OP = 'UPDATE' THEN
        -- Student changed classes
        IF OLD.class_id IS NOT NULL AND OLD.class_id != COALESCE(NEW.class_id, OLD.class_id) THEN
            -- Remove from old class
            UPDATE public.classes 
            SET 
                current_students = GREATEST(current_students - 1, 0),
                is_full = (current_students - 1) >= capacity,
                updated_at = timezone('utc'::text, now())
            WHERE id = OLD.class_id;
        END IF;
        
        IF NEW.class_id IS NOT NULL AND NEW.class_id != COALESCE(OLD.class_id, NEW.class_id) THEN
            -- Add to new class
            UPDATE public.classes 
            SET 
                current_students = current_students + 1,
                is_full = (current_students + 1) >= capacity,
                updated_at = timezone('utc'::text, now())
            WHERE id = NEW.class_id;
        END IF;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Create triggers to automatically update class student counts
DROP TRIGGER IF EXISTS update_class_count_on_profile_insert ON public.profiles;
DROP TRIGGER IF EXISTS update_class_count_on_profile_update ON public.profiles;
DROP TRIGGER IF EXISTS update_class_count_on_profile_delete ON public.profiles;

CREATE TRIGGER update_class_count_on_profile_insert
    AFTER INSERT ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_class_student_count();

CREATE TRIGGER update_class_count_on_profile_update
    AFTER UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_class_student_count();

CREATE TRIGGER update_class_count_on_profile_delete
    AFTER DELETE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_class_student_count();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.classes TO anon, authenticated;
GRANT SELECT ON public.class_teachers TO authenticated;
GRANT SELECT ON public.class_schedules TO authenticated;
GRANT SELECT ON public.class_whatsapp_groups TO authenticated;

-- Allow teachers to insert/update their class data
GRANT INSERT, UPDATE ON public.class_teachers TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.class_schedules TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.class_whatsapp_groups TO authenticated;