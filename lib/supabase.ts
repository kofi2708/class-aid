import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ''

if (!supabaseUrl) {
  throw new Error('Missing EXPO_PUBLIC_SUPABASE_URL environment variable. Please check your .env file.')
}

if (!supabaseAnonKey) {
  throw new Error('Missing EXPO_PUBLIC_SUPABASE_ANON_KEY environment variable. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    detectSessionInUrl: false,
  },
})

// Database types based on your schema
export interface Profile {
  id: string
  user_id: string
  full_name: string
  form?: 1 | 2 | 3
  contact_number?: string
  school?: string
  course?: string
  role: 'student' | 'teacher' | 'parent'
  subject?: string
  avatar_url?: string
  is_online: boolean
  last_seen: string
  class_id?: string
  has_paid: boolean
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  email: string
  full_name?: string
  form?: 1 | 2 | 3  // Student form level
  contact_number?: string
  school?: string
  course?: string
  has_paid: boolean
  payment_confirmed_at?: string
  class_assigned: boolean
  admin_approved: boolean
  assigned_by?: string
  assigned_at?: string
  created_at: string
  updated_at: string
}

export interface OnlineClass {
  id: string
  subject: string
  teacher: string
  time: string
  duration: string
  meeting_link: string
  description: string
  color: string
  background_color: string
  day: string
  is_live: boolean
  students_count: number
  created_at: string
  updated_at: string
}

export interface Teacher {
  id: string
  name: string
  subject: string
  whatsapp_number: string
  phone?: string  // Contact phone number
  whatsapp?: string  // WhatsApp link
  avatar_url: string
  is_online: boolean
  description: string
  group_assigned?: string
  created_at: string
  updated_at: string
}

export interface Subject {
  id: string
  slug: string
  name: string
  short_name: string
  icon_name: string
  color: string
  background_color: string
  description: string
  full_description?: string
  difficulty: 'Core' | 'Elective'
  duration?: string
  exam_format?: string
  grading_system?: string
  display_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface SubjectTopic {
  id: string
  subject_id: string
  topic_name: string
  display_order: number
}

export interface SubjectCareerPath {
  id: string
  subject_id: string
  career_path: string
  display_order: number
}

export interface SubjectApplication {
  id: string
  subject_id: string
  application: string
  display_order: number
}

export interface SubjectSkill {
  id: string
  subject_id: string
  skill: string
  display_order: number
}

export interface MonthlyTopic {
  id: string
  subject_id: string
  month: string
  topic_name: string
  resources: string[]
  display_order: number
}

export interface WhatsAppGroup {
  id: string
  name: string
  description: string
  invite_link: string
  member_count: number
  category: 'academic' | 'general' | 'announcements'
  icon_emoji: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface StudentTeacher {
  id: string
  student_id: string
  teacher_id: string
  subject: string
  created_at: string
}

export interface StudentGroup {
  id: string
  student_id: string
  group_id: string
  joined_at: string
}

export interface StudyReminder {
  id: string
  user_id: string
  title: string
  description?: string
  due_date: string
  is_completed: boolean
  created_at: string
}

export interface Class {
  id: string
  name: string
  description?: string
  capacity: number
  current_students: number
  is_full: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ClassTeacher {
  id: string
  class_id: string
  teacher_id: string
  subject: string
  is_class_teacher: boolean
  contact_number?: string
  whatsapp_link?: string
  assigned_at: string
  classes?: Class
  teachers?: Profile
}

export interface ClassSchedule {
  id: string
  class_id: string
  subject: string
  teacher_id: string
  day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  start_time: string
  end_time: string
  is_recurring: boolean
  meeting_link?: string
  created_at: string
  classes?: Class
  teachers?: Profile
}

export interface ClassWhatsappGroup {
  id: string
  class_id: string
  group_name: string
  group_link: string
  group_type: 'general' | 'subject_specific' | 'announcements'
  subject?: string
  created_at: string
  classes?: Class
}

export interface StudyNote {
  id: string
  user_id: string
  title: string
  content: string
  subject?: string
  is_pinned: boolean
  created_at: string
  updated_at: string
}

export interface PaymentConfig {
  id: string
  momo_number: string
  whatsapp_number: string
  whatsapp_link: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface LearningZone {
  id: string
  name: string
  description?: string
  icon?: string
  display_order: number
  created_at: string
  updated_at: string
}

export interface ResourceCategory {
  id: string
  name: string
  description?: string
  color: string
  created_at: string
  updated_at: string
}

export interface Video {
  id: string
  title: string
  description: string
  youtube_url: string
  thumbnail_url: string
  duration: string
  industrial_application: string
  learning_zone_id?: string
  category_id?: string
  views: number
  is_published: boolean
  published_at: string
  created_at: string
  updated_at: string
  learning_zones?: LearningZone
  resource_categories?: ResourceCategory
}

// Video service functions
export const videoService = {
  // Get all published videos for homepage
  async getAllVideos() {
    const { data, error } = await supabase
      .from('videos')
      .select(`
        *,
        learning_zones(*),
        resource_categories(*)
      `)
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Increment video view count
  async incrementViews(videoId: string) {
    // First get current views
    const { data: video } = await supabase
      .from('videos')
      .select('views')
      .eq('id', videoId)
      .single();
    
    // Then increment
    const { error } = await supabase
      .from('videos')
      .update({ views: (video?.views || 0) + 1 })
      .eq('id', videoId);

    if (error) throw error;
  },

  // Get videos by subject/learning zone
  async getVideosBySubject(subject: string) {
    const { data, error } = await supabase
      .from('videos')
      .select(`
        *,
        learning_zones(*),
        resource_categories(*)
      `)
      .eq('is_published', true)
      .eq('learning_zones.name', subject)
      .order('published_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Search videos
  async searchVideos(query: string) {
    const { data, error } = await supabase
      .from('videos')
      .select(`
        *,
        learning_zones(*),
        resource_categories(*)
      `)
      .eq('is_published', true)
      .or(`title.ilike.%${query}%,description.ilike.%${query}%,industrial_application.ilike.%${query}%`)
      .order('published_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get all learning zones (subjects) for filter
  async getLearningZones() {
    const { data, error } = await supabase
      .from('learning_zones')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) throw error;
    return data || [];
  }
};

// Subjects service functions
export const subjectsService = {
  // Get all active subjects (optimized to fetch only necessary fields for list view)
  async getAllSubjects() {
    const { data, error } = await supabase
      .from('subjects')
      .select('id, slug, name, short_name, icon_name, color, background_color, description, difficulty, display_order')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get subject by slug
  async getSubjectBySlug(slug: string) {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error) throw error;
    return data;
  },

  // Get subject topics
  async getSubjectTopics(subjectId: string) {
    const { data, error } = await supabase
      .from('subject_topics')
      .select('*')
      .eq('subject_id', subjectId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get subject career paths
  async getSubjectCareerPaths(subjectId: string) {
    const { data, error } = await supabase
      .from('subject_career_paths')
      .select('*')
      .eq('subject_id', subjectId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get subject applications
  async getSubjectApplications(subjectId: string) {
    const { data, error } = await supabase
      .from('subject_applications')
      .select('*')
      .eq('subject_id', subjectId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get subject skills
  async getSubjectSkills(subjectId: string) {
    const { data, error } = await supabase
      .from('subject_skills')
      .select('*')
      .eq('subject_id', subjectId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get monthly topics for a specific month
  async getMonthlyTopics(subjectId: string, month: string) {
    const { data, error } = await supabase
      .from('monthly_topics')
      .select('*')
      .eq('subject_id', subjectId)
      .eq('month', month)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get current month's topics for a subject
  async getCurrentMonthTopics(subjectId: string) {
    const currentMonth = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date());
    return this.getMonthlyTopics(subjectId, currentMonth);
  },

  // Get all months that have topics for a subject
  async getAvailableMonths(subjectId: string) {
    const { data, error } = await supabase
      .from('monthly_topics')
      .select('month')
      .eq('subject_id', subjectId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    
    // Return unique months
    const uniqueMonths = [...new Set(data?.map(item => item.month) || [])];
    return uniqueMonths;
  },

  // Get complete subject details with all related data
  async getSubjectDetails(slug: string) {
    const subject = await this.getSubjectBySlug(slug);
    if (!subject) return null;

    const [topics, careerPaths, applications, skills, currentMonthTopics] = await Promise.all([
      this.getSubjectTopics(subject.id),
      this.getSubjectCareerPaths(subject.id),
      this.getSubjectApplications(subject.id),
      this.getSubjectSkills(subject.id),
      this.getCurrentMonthTopics(subject.id),
    ]);

    return {
      ...subject,
      topics,
      careerPaths,
      applications,
      skills,
      currentMonthTopics,
      currentMonth: new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date()),
    };
  }
};

// Syllabus types
export interface SyllabusYear {
  id: string;
  subject_slug: string;
  name: string;
  display_order: number;
  created_at: string;
  updated_at: string;
  terms?: SyllabusTerm[];
}

export interface SyllabusTerm {
  id: string;
  year_id: string;
  name: string;
  description?: string;
  display_order: number;
  created_at: string;
  updated_at: string;
  topics?: SyllabusTopic[];
}

export interface SyllabusTopic {
  id: string;
  term_id: string;
  title: string;
  description?: string;
  duration: string;
  objectives: string[];
  is_completed: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

// Syllabus service functions
export const syllabusService = {
  // ==================== READ OPERATIONS ====================
  
  // Get complete syllabus for a subject
  async getSyllabusForSubject(subjectSlug: string): Promise<SyllabusYear[]> {
    const { data: years, error } = await supabase
      .from('syllabus_years')
      .select(`
        *,
        terms:syllabus_terms(
          *,
          topics:syllabus_topics(*)
        )
      `)
      .eq('subject_slug', subjectSlug)
      .order('display_order', { ascending: true });

    if (error) throw error;
    
    // Sort terms and topics by display_order
    return (years || []).map(year => ({
      ...year,
      terms: (year.terms || [])
        .sort((a: SyllabusTerm, b: SyllabusTerm) => a.display_order - b.display_order)
        .map((term: SyllabusTerm) => ({
          ...term,
          topics: (term.topics || []).sort((a: SyllabusTopic, b: SyllabusTopic) => a.display_order - b.display_order)
        }))
    }));
  },

  // Get all years for a subject
  async getYears(subjectSlug: string): Promise<SyllabusYear[]> {
    const { data, error } = await supabase
      .from('syllabus_years')
      .select('*')
      .eq('subject_slug', subjectSlug)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get all terms for a year
  async getTerms(yearId: string): Promise<SyllabusTerm[]> {
    const { data, error } = await supabase
      .from('syllabus_terms')
      .select('*')
      .eq('year_id', yearId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get all topics for a term
  async getTopics(termId: string): Promise<SyllabusTopic[]> {
    const { data, error } = await supabase
      .from('syllabus_topics')
      .select('*')
      .eq('term_id', termId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // ==================== YEAR OPERATIONS ====================
  
  // Create a new year
  async createYear(year: {
    subject_slug: string;
    name: string;
    display_order?: number;
  }): Promise<SyllabusYear> {
    // Get max display_order if not provided
    if (year.display_order === undefined) {
      const { data: existing } = await supabase
        .from('syllabus_years')
        .select('display_order')
        .eq('subject_slug', year.subject_slug)
        .order('display_order', { ascending: false })
        .limit(1);
      
      year.display_order = (existing?.[0]?.display_order || 0) + 1;
    }

    const { data, error } = await supabase
      .from('syllabus_years')
      .insert(year)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create year');
    return data[0];
  },

  // Update a year
  async updateYear(id: string, updates: {
    name?: string;
    display_order?: number;
  }): Promise<SyllabusYear> {
    const { data, error } = await supabase
      .from('syllabus_years')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update year');
    return data[0];
  },

  // Delete a year (cascades to terms and topics)
  async deleteYear(id: string): Promise<void> {
    const { error } = await supabase
      .from('syllabus_years')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // ==================== TERM OPERATIONS ====================
  
  // Create a new term
  async createTerm(term: {
    year_id: string;
    name: string;
    description?: string;
    display_order?: number;
  }): Promise<SyllabusTerm> {
    // Get max display_order if not provided
    if (term.display_order === undefined) {
      const { data: existing } = await supabase
        .from('syllabus_terms')
        .select('display_order')
        .eq('year_id', term.year_id)
        .order('display_order', { ascending: false })
        .limit(1);
      
      term.display_order = (existing?.[0]?.display_order || 0) + 1;
    }

    const { data, error } = await supabase
      .from('syllabus_terms')
      .insert(term)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create term');
    return data[0];
  },

  // Update a term
  async updateTerm(id: string, updates: {
    name?: string;
    description?: string;
    display_order?: number;
  }): Promise<SyllabusTerm> {
    const { data, error } = await supabase
      .from('syllabus_terms')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update term');
    return data[0];
  },

  // Delete a term (cascades to topics)
  async deleteTerm(id: string): Promise<void> {
    const { error } = await supabase
      .from('syllabus_terms')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // ==================== TOPIC OPERATIONS ====================
  
  // Create a new topic
  async createTopic(topic: {
    term_id: string;
    title: string;
    description?: string;
    duration?: string;
    objectives?: string[];
    display_order?: number;
  }): Promise<SyllabusTopic> {
    // Get max display_order if not provided
    if (topic.display_order === undefined) {
      const { data: existing } = await supabase
        .from('syllabus_topics')
        .select('display_order')
        .eq('term_id', topic.term_id)
        .order('display_order', { ascending: false })
        .limit(1);
      
      topic.display_order = (existing?.[0]?.display_order || 0) + 1;
    }

    const { data, error } = await supabase
      .from('syllabus_topics')
      .insert({
        ...topic,
        duration: topic.duration || '2 weeks',
        objectives: topic.objectives || [],
      })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create topic');
    return data[0];
  },

  // Update a topic
  async updateTopic(id: string, updates: {
    title?: string;
    description?: string;
    duration?: string;
    objectives?: string[];
    is_completed?: boolean;
    display_order?: number;
  }): Promise<SyllabusTopic> {
    const { data, error } = await supabase
      .from('syllabus_topics')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update topic');
    return data[0];
  },

  // Delete a topic
  async deleteTopic(id: string): Promise<void> {
    const { error } = await supabase
      .from('syllabus_topics')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Toggle topic completion status
  async toggleTopicCompletion(id: string, isCompleted: boolean): Promise<SyllabusTopic> {
    return this.updateTopic(id, { is_completed: isCompleted });
  },

  // ==================== UTILITY OPERATIONS ====================
  
  // Check if syllabus exists for a subject (to determine if we should use DB or fallback)
  async hasSyllabus(subjectSlug: string): Promise<boolean> {
    const { count, error } = await supabase
      .from('syllabus_years')
      .select('id', { count: 'exact', head: true })
      .eq('subject_slug', subjectSlug);

    if (error) return false;
    return (count || 0) > 0;
  },

  // Reorder years
  async reorderYears(subjectSlug: string, yearIds: string[]): Promise<void> {
    const updates = yearIds.map((id, index) => 
      supabase
        .from('syllabus_years')
        .update({ display_order: index + 1 })
        .eq('id', id)
    );
    
    await Promise.all(updates);
  },

  // Reorder terms within a year
  async reorderTerms(yearId: string, termIds: string[]): Promise<void> {
    const updates = termIds.map((id, index) => 
      supabase
        .from('syllabus_terms')
        .update({ display_order: index + 1 })
        .eq('id', id)
    );
    
    await Promise.all(updates);
  },

  // Reorder topics within a term
  async reorderTopics(termId: string, topicIds: string[]): Promise<void> {
    const updates = topicIds.map((id, index) => 
      supabase
        .from('syllabus_topics')
        .update({ display_order: index + 1 })
        .eq('id', id)
    );
    
    await Promise.all(updates);
  },
};

// Reachout service functions
export const reachoutService = {
  // Get teachers for a specific student
  async getStudentTeachers(studentId: string) {
    const { data, error } = await supabase
      .from('student_teachers')
      .select(`
        *,
        teachers(*)
      `)
      .eq('student_id', studentId);

    if (error) throw error;
    return data?.map(relation => relation.teachers) || [];
  },

  // Get WhatsApp groups for a specific student
  async getStudentWhatsAppGroups(studentId: string) {
    const { data, error } = await supabase
      .from('student_groups')
      .select(`
        *,
        whatsapp_groups(*)
      `)
      .eq('student_id', studentId);

    if (error) throw error;
    return data?.map(relation => relation.whatsapp_groups).filter(group => group?.is_active) || [];
  },

  // Get all teachers (for admin use)
  async getAllTeachers() {
    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .order('name');

    if (error) throw error;
    return data;
  },

  // Get teachers assigned to a specific class
  async getClassTeachers(classId: string) {
    const { data, error } = await supabase
      .from('class_teachers')
      .select(`
        *,
        teachers:profiles!class_teachers_teacher_id_fkey(
          id,
          full_name,
          subject,
          avatar_url
        ),
        classes(name)
      `)
      .eq('class_id', classId);

    if (error) throw error;
    
    // Transform to match Teacher interface format
    return data?.map(relation => ({
      id: relation.teachers?.id,
      name: relation.teachers?.full_name,
      subject: relation.subject,
      phone: relation.contact_number || '', // From class_teachers table
      whatsapp: relation.whatsapp_link || '', // From class_teachers table
      avatar_url: relation.teachers?.avatar_url,
      is_class_teacher: relation.is_class_teacher,
      class_name: relation.classes?.name
    })).filter(teacher => teacher.id) || [];
  },

  // Get WhatsApp groups for a specific class
  async getClassWhatsAppGroups(classId: string) {
    const { data, error } = await supabase
      .from('class_whatsapp_groups')
      .select(`
        *,
        classes(name)
      `)
      .eq('class_id', classId);

    if (error) throw error;
    return data || [];
  },

  // Get all WhatsApp groups (for admin use)
  async getAllWhatsAppGroups() {
    const { data, error } = await supabase
      .from('whatsapp_groups')
      .select('*')
      .eq('is_active', true)
      .order('category', { ascending: true })
      .order('name', { ascending: true });

    if (error) throw error;
    return data;
  },

  // Create new teacher
  async createTeacher(teacher: {
    name: string;
    subject: string;
    whatsapp_number: string;
    avatar_url?: string;
    is_online?: boolean;
    description?: string;
  }) {
    const { data, error } = await supabase
      .from('teachers')
      .insert(teacher)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update teacher
  async updateTeacher(id: string, updates: Partial<Teacher>) {
    const { data, error } = await supabase
      .from('teachers')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete teacher
  async deleteTeacher(id: string) {
    const { error } = await supabase
      .from('teachers')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Create new WhatsApp group
  async createWhatsAppGroup(group: {
    name: string;
    description: string;
    invite_link: string;
    member_count?: number;
    category: 'academic' | 'general' | 'announcements';
    icon_emoji?: string;
    is_active?: boolean;
  }) {
    const { data, error } = await supabase
      .from('whatsapp_groups')
      .insert(group)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update WhatsApp group
  async updateWhatsAppGroup(id: string, updates: Partial<WhatsAppGroup>) {
    const { data, error } = await supabase
      .from('whatsapp_groups')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete WhatsApp group (soft delete by setting is_active to false)
  async deleteWhatsAppGroup(id: string) {
    const { data, error } = await supabase
      .from('whatsapp_groups')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get teachers by subject
  async getTeachersBySubject(subject: string) {
    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .ilike('subject', `%${subject}%`)
      .order('name');

    if (error) throw error;
    return data;
  },

  // Get groups by category
  async getGroupsByCategory(category: 'academic' | 'general' | 'announcements') {
    const { data, error } = await supabase
      .from('whatsapp_groups')
      .select('*')
      .eq('category', category)
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data;
  },

  // Update teacher online status
  async updateTeacherOnlineStatus(id: string, isOnline: boolean) {
    const { data, error } = await supabase
      .from('teachers')
      .update({ is_online: isOnline })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update group member count
  async updateGroupMemberCount(id: string, memberCount: number) {
    const { data, error } = await supabase
      .from('whatsapp_groups')
      .update({ member_count: memberCount })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Add student-teacher relationship
  async addStudentTeacher(studentId: string, teacherId: string, subject: string) {
    const { data, error } = await supabase
      .from('student_teachers')
      .insert({
        student_id: studentId,
        teacher_id: teacherId,
        subject: subject
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Add student-group relationship
  async addStudentGroup(studentId: string, groupId: string) {
    const { data, error } = await supabase
      .from('student_groups')
      .insert({
        student_id: studentId,
        group_id: groupId
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Remove student-teacher relationship
  async removeStudentTeacher(studentId: string, teacherId: string) {
    const { error } = await supabase
      .from('student_teachers')
      .delete()
      .eq('student_id', studentId)
      .eq('teacher_id', teacherId);

    if (error) throw error;
  },

  // Remove student-group relationship
  async removeStudentGroup(studentId: string, groupId: string) {
    const { error } = await supabase
      .from('student_groups')
      .delete()
      .eq('student_id', studentId)
      .eq('group_id', groupId);

    if (error) throw error;
  }
};

// User service functions
export const userService = {
  // Get user data
  async getUser(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data as User;
  },

  // Update user data
  async updateUser(userId: string, updates: Partial<User>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as User;
  },

  // Check payment status
  async checkPaymentStatus(userId: string) {
    const { data, error } = await supabase
      .rpc('get_user_payment_status', { user_id: userId });

    if (error) throw error;
    return data as boolean;
  },

  // Get all users (admin only)
  async getAllUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as User[];
  },

  // Confirm payment (admin only)
  async confirmPayment(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .update({ 
        has_paid: true,
        payment_confirmed_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as User;
  },

  // Get pending users (admin only) - users who have signed up but not been approved
  async getPendingUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('admin_approved', false)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as User[];
  },

  // Approve user and assign to class (admin only)
  async approveAndAssignUser(userId: string, classId: string, adminId: string) {
    const { data, error } = await supabase
      .from('users')
      .update({ 
        admin_approved: true,
        class_assigned: true,
        assigned_by: adminId,
        assigned_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    // Also update the user's profile with the class assignment
    await profileService.updateProfile(userId, { class_id: classId });

    return data as User;
  }
};

// Payment Configuration service functions
export const paymentConfigService = {
  // Get active payment configuration
  async getActiveConfig() {
    const { data, error } = await supabase
      .from('payment_config')
      .select('*')
      .eq('is_active', true)
      .single();

    if (error) {
      // If no config exists, return default values
      if (error.code === 'PGRST116') {
        return {
          momo_number: '0123456789',
          whatsapp_number: '233123456789',
          whatsapp_link: 'https://wa.me/233123456789'
        };
      }
      throw error;
    }
    return data as PaymentConfig;
  },

  // Update payment configuration (admin only)
  async updateConfig(updates: {
    momo_number?: string;
    whatsapp_number?: string;
    whatsapp_link?: string;
  }) {
    // First, deactivate all existing configs
    await supabase
      .from('payment_config')
      .update({ is_active: false })
      .eq('is_active', true);

    // Create new active config
    const { data, error } = await supabase
      .from('payment_config')
      .insert({
        ...updates,
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    return data as PaymentConfig;
  },

  // Get all payment configurations (admin only)
  async getAllConfigs() {
    const { data, error } = await supabase
      .from('payment_config')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as PaymentConfig[];
  }
};

// Study Reminders service functions
export const studyRemindersService = {
  // Get all study reminders for the current user
  async getReminders() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('study_reminders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as StudyReminder[];
  },

  // Create a new study reminder
  async createReminder(reminderData: {
    title: string;
    subject: string;
    time: string;
    days: string[];
    description?: string;
    reminder_type: 'study' | 'assignment' | 'exam' | 'break';
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('study_reminders')
      .insert({
        ...reminderData,
        user_id: user.id,
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    return data as StudyReminder;
  },

  // Update an existing study reminder
  async updateReminder(id: string, updates: {
    title?: string;
    subject?: string;
    time?: string;
    days?: string[];
    description?: string;
    reminder_type?: 'study' | 'assignment' | 'exam' | 'break';
    is_active?: boolean;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('study_reminders')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    return data as StudyReminder;
  },

  // Delete a study reminder
  async deleteReminder(id: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('study_reminders')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
    return true;
  }
};

// Study Notes service functions
export const studyNotesService = {
  // Get all study notes for the current user
  async getNotes() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('study_notes')
      .select('*')
      .eq('user_id', user.id)
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data as StudyNote[];
  },

  // Create a new study note
  async createNote(noteData: {
    title: string;
    content: string;
    subject?: string;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('study_notes')
      .insert({
        ...noteData,
        user_id: user.id,
        is_pinned: false
      })
      .select()
      .single();

    if (error) throw error;
    return data as StudyNote;
  },

  // Update an existing study note
  async updateNote(id: string, updates: {
    title?: string;
    content?: string;
    subject?: string;
    is_pinned?: boolean;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('study_notes')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    return data as StudyNote;
  },

  // Delete a study note
  async deleteNote(id: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('study_notes')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
    return true;
  }
};

// Profile service functions
export const profileService = {
  // Get user profile by user ID
  async getProfile(userId: string) {
    const { data: existingProfile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    
    // If profile exists, return it
    if (existingProfile) {
      return existingProfile;
    }
    
    // If no profile exists, create one with default values
    const { data: newProfile, error: insertError } = await supabase
      .from('profiles')
      .insert({
        user_id: userId,
        full_name: 'New User',
        role: 'student',
        is_online: false,
        last_seen: new Date().toISOString()
      })
      .select()
      .single();
    
    if (insertError) throw insertError;
    return newProfile;
  },

  // Update user profile
  async updateProfile(profileId: string, updates: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profileId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get current user's class ID
  async getCurrentUserClass(): Promise<string | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const profile = await this.getProfile(user.id);
    return profile?.class_id || null;
  },

  // Get all available classes
  async getAvailableClasses(): Promise<Class[]> {
    const { data, error } = await supabase
      .from('classes')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  },

  // Admin: Create new class
  async createClass(classData: {
    name: string;
    description?: string;
    capacity?: number;
  }): Promise<Class> {
    const { data, error } = await supabase
      .from('classes')
      .insert({
        name: classData.name,
        description: classData.description,
        capacity: classData.capacity || 50,
        current_students: 0,
        is_full: false,
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Admin: Update class (including toggle is_full)
  async updateClass(classId: string, updates: Partial<Class>): Promise<Class> {
    const { data, error } = await supabase
      .from('classes')
      .update(updates)
      .eq('id', classId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Admin: Get all classes (including inactive)
  async getAllClasses(): Promise<Class[]> {
    const { data, error } = await supabase
      .from('classes')
      .select('*')
      .order('name');

    if (error) throw error;
    return data || [];
  },

  // Admin: Toggle class full status
  async toggleClassFull(classId: string, isFull: boolean): Promise<Class> {
    const { data, error } = await supabase
      .from('classes')
      .update({ is_full: isFull })
      .eq('id', classId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

// Schedule service functions for class-based content
export const scheduleService = {
  // Get class-specific schedules for a user
  async getClassSchedules(classId?: string) {
    if (!classId) {
      // If no class assigned, return empty array
      return [];
    }

    const { data, error } = await supabase
      .from('class_schedules')
      .select(`
        *,
        classes(name),
        teachers:profiles!class_schedules_teacher_id_fkey(full_name, subject)
      `)
      .eq('class_id', classId)
      .order('day_of_week', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data;
  },

  // Get all online classes (fallback when no class assigned)
  async getAllOnlineClasses() {
    const { data, error } = await supabase
      .from('online_classes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Get current user's schedules based on their class
  async getCurrentUserSchedules() {
    const userClassId = await profileService.getCurrentUserClass();
    
    if (userClassId) {
      return await this.getClassSchedules(userClassId);
    } else {
      // Fallback to general online classes if no class assigned
      return await this.getAllOnlineClasses();
    }
  }
};

// ==================== DIFFICULT CONCEPTS TYPES ====================

export interface DifficultConcept {
  id: string;
  subject_slug: string;
  topic_id?: string; // NULL = General Concept
  title: string;
  description?: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  category?: string; // For general concepts: 'Fundamentals', 'Problem Solving', etc.
  thumbnail_url?: string;
  display_order: number;
  is_published: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
  // Joined data
  explanations?: ConceptExplanation[];
  videos?: ConceptVideo[];
  key_points?: ConceptKeyPoint[];
  // Topic info (from view or join)
  topic_title?: string;
  term_name?: string;
  year_name?: string;
  video_count?: number;
  explanation_count?: number;
}

// Grouped concepts by topic
export interface TopicWithConcepts {
  topic_id: string;
  topic_title: string;
  term_name: string;
  year_name: string;
  concepts: DifficultConcept[];
}

// General concept category
export interface GeneralConceptCategory {
  category: string;
  concepts: DifficultConcept[];
}

export const GENERAL_CONCEPT_CATEGORIES = [
  'Fundamentals',
  'Problem Solving',
  'Exam Strategies',
  'Common Mistakes',
  'Real-World Applications',
] as const;

export interface ConceptExplanation {
  id: string;
  concept_id: string;
  section_title: string;
  content: string;
  section_order: number;
  created_at: string;
  updated_at: string;
}

export interface ConceptVideo {
  id: string;
  concept_id: string;
  title: string;
  description?: string;
  video_url: string;
  video_type: 'youtube' | 'upload';
  duration_seconds?: number;
  thumbnail_url?: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ConceptKeyPoint {
  id: string;
  concept_id: string;
  point_text: string;
  point_type: 'tip' | 'warning' | 'important' | 'example';
  display_order: number;
  created_at: string;
}

// ==================== DIFFICULT CONCEPTS SERVICE ====================

export const difficultConceptsService = {
  // ==================== READ OPERATIONS ====================

  // Get syllabus structure for a subject (years with terms and topics)
  async getSyllabusStructure(subjectSlug: string): Promise<SyllabusYear[]> {
    return syllabusService.getSyllabusForSubject(subjectSlug);
  },

  // Get concepts grouped by topic for a subject
  async getConceptsByTopic(subjectSlug: string): Promise<TopicWithConcepts[]> {
    const { data, error } = await supabase
      .from('difficult_concepts')
      .select(`
        *,
        explanations:concept_explanations(id),
        videos:concept_videos(id),
        key_points:concept_key_points(*)
      `)
      .eq('subject_slug', subjectSlug)
      .eq('is_published', true)
      .not('topic_id', 'is', null)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching concepts by topic:', error);
      return [];
    }

    // Get topic info for each concept
    const topicIds = [...new Set((data || []).map(c => c.topic_id).filter(Boolean))];
    
    if (topicIds.length === 0) return [];

    // Get topic details with term and year info
    const { data: topicsData } = await supabase
      .from('syllabus_topics')
      .select(`
        id,
        title,
        term:syllabus_terms(
          id,
          name,
          year:syllabus_years(id, name)
        )
      `)
      .in('id', topicIds);

    const topicsMap = new Map<string, { title: string; term_name: string; year_name: string }>();
    (topicsData || []).forEach((t: any) => {
      topicsMap.set(t.id, {
        title: t.title,
        term_name: t.term?.name || '',
        year_name: t.term?.year?.name || '',
      });
    });

    // Group concepts by topic
    const groupedMap = new Map<string, TopicWithConcepts>();
    
    (data || []).forEach(concept => {
      const topicInfo = topicsMap.get(concept.topic_id);
      if (!topicInfo) return;

      if (!groupedMap.has(concept.topic_id)) {
        groupedMap.set(concept.topic_id, {
          topic_id: concept.topic_id,
          topic_title: topicInfo.title,
          term_name: topicInfo.term_name,
          year_name: topicInfo.year_name,
          concepts: [],
        });
      }

      groupedMap.get(concept.topic_id)!.concepts.push({
        ...concept,
        topic_title: topicInfo.title,
        term_name: topicInfo.term_name,
        year_name: topicInfo.year_name,
        video_count: concept.videos?.length || 0,
        explanation_count: concept.explanations?.length || 0,
        key_points: (concept.key_points || []).sort((a: ConceptKeyPoint, b: ConceptKeyPoint) => a.display_order - b.display_order),
      });
    });

    return Array.from(groupedMap.values());
  },

  // Get concepts for a specific topic
  async getConceptsForTopic(topicId: string): Promise<DifficultConcept[]> {
    const { data, error } = await supabase
      .from('difficult_concepts')
      .select(`
        *,
        explanations:concept_explanations(*),
        videos:concept_videos(*),
        key_points:concept_key_points(*)
      `)
      .eq('topic_id', topicId)
      .eq('is_published', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching concepts for topic:', error);
      return [];
    }

    return (data || []).map(concept => ({
      ...concept,
      explanations: (concept.explanations || []).sort((a: ConceptExplanation, b: ConceptExplanation) => a.section_order - b.section_order),
      videos: (concept.videos || []).sort((a: ConceptVideo, b: ConceptVideo) => a.display_order - b.display_order),
      key_points: (concept.key_points || []).sort((a: ConceptKeyPoint, b: ConceptKeyPoint) => a.display_order - b.display_order),
    }));
  },

  // Get general concepts (not linked to any topic)
  async getGeneralConcepts(subjectSlug: string): Promise<GeneralConceptCategory[]> {
    const { data, error } = await supabase
      .from('difficult_concepts')
      .select(`
        *,
        explanations:concept_explanations(id),
        videos:concept_videos(id),
        key_points:concept_key_points(*)
      `)
      .eq('subject_slug', subjectSlug)
      .eq('is_published', true)
      .is('topic_id', null)
      .order('category', { ascending: true })
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching general concepts:', error);
      return [];
    }

    // Group by category
    const groupedMap = new Map<string, GeneralConceptCategory>();
    
    (data || []).forEach(concept => {
      const category = concept.category || 'Uncategorized';
      
      if (!groupedMap.has(category)) {
        groupedMap.set(category, { category, concepts: [] });
      }

      groupedMap.get(category)!.concepts.push({
        ...concept,
        video_count: concept.videos?.length || 0,
        explanation_count: concept.explanations?.length || 0,
        key_points: (concept.key_points || []).sort((a: ConceptKeyPoint, b: ConceptKeyPoint) => a.display_order - b.display_order),
      });
    });

    return Array.from(groupedMap.values());
  },

  // Get all concepts for a subject (for backwards compatibility)
  async getConceptsForSubject(subjectSlug: string): Promise<DifficultConcept[]> {
    const { data, error } = await supabase
      .from('difficult_concepts')
      .select(`
        *,
        explanations:concept_explanations(*),
        videos:concept_videos(*),
        key_points:concept_key_points(*)
      `)
      .eq('subject_slug', subjectSlug)
      .eq('is_published', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching concepts:', error);
      return [];
    }

    return (data || []).map(concept => ({
      ...concept,
      explanations: (concept.explanations || []).sort((a: ConceptExplanation, b: ConceptExplanation) => a.section_order - b.section_order),
      videos: (concept.videos || []).sort((a: ConceptVideo, b: ConceptVideo) => a.display_order - b.display_order),
      key_points: (concept.key_points || []).sort((a: ConceptKeyPoint, b: ConceptKeyPoint) => a.display_order - b.display_order),
    }));
  },

  // Get all concepts for admin (including unpublished)
  async getAllConceptsForAdmin(subjectSlug: string): Promise<DifficultConcept[]> {
    const { data, error } = await supabase
      .from('difficult_concepts')
      .select(`
        *,
        explanations:concept_explanations(id),
        videos:concept_videos(id),
        key_points:concept_key_points(id)
      `)
      .eq('subject_slug', subjectSlug)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching concepts for admin:', error);
      return [];
    }

    // Get topic info
    const topicIds = [...new Set((data || []).map(c => c.topic_id).filter(Boolean))];
    const { data: topicsData } = await supabase
      .from('syllabus_topics')
      .select(`
        id,
        title,
        term:syllabus_terms(name, year:syllabus_years(name))
      `)
      .in('id', topicIds);

    const topicsMap = new Map<string, { title: string; term_name: string; year_name: string }>();
    (topicsData || []).forEach((t: any) => {
      topicsMap.set(t.id, {
        title: t.title,
        term_name: t.term?.name || '',
        year_name: t.term?.year?.name || '',
      });
    });

    return (data || []).map(concept => {
      const topicInfo = concept.topic_id ? topicsMap.get(concept.topic_id) : null;
      return {
        ...concept,
        topic_title: topicInfo?.title,
        term_name: topicInfo?.term_name,
        year_name: topicInfo?.year_name,
        video_count: concept.videos?.length || 0,
        explanation_count: concept.explanations?.length || 0,
      };
    });
  },

  // Get single concept with all details
  async getConceptById(id: string): Promise<DifficultConcept | null> {
    const { data, error } = await supabase
      .from('difficult_concepts')
      .select(`
        *,
        explanations:concept_explanations(*),
        videos:concept_videos(*),
        key_points:concept_key_points(*)
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching concept:', error);
      return null;
    }

    return {
      ...data,
      explanations: (data.explanations || []).sort((a: ConceptExplanation, b: ConceptExplanation) => a.section_order - b.section_order),
      videos: (data.videos || []).sort((a: ConceptVideo, b: ConceptVideo) => a.display_order - b.display_order),
      key_points: (data.key_points || []).sort((a: ConceptKeyPoint, b: ConceptKeyPoint) => a.display_order - b.display_order),
    };
  },

  // Check if subject has concepts
  async hasConcepts(subjectSlug: string): Promise<boolean> {
    const { count, error } = await supabase
      .from('difficult_concepts')
      .select('*', { count: 'exact', head: true })
      .eq('subject_slug', subjectSlug)
      .eq('is_published', true);

    if (error) {
      console.error('Error checking concepts:', error);
      return false;
    }
    return (count || 0) > 0;
  },

  // Increment view count
  async incrementViewCount(conceptId: string): Promise<void> {
    const { error } = await supabase.rpc('increment_concept_view_count', { concept_id: conceptId });
    if (error) {
      // Fallback to manual update if RPC doesn't exist
      const { data: concept } = await supabase
        .from('difficult_concepts')
        .select('view_count')
        .eq('id', conceptId)
        .single();
      
      if (concept) {
        await supabase
          .from('difficult_concepts')
          .update({ view_count: (concept.view_count || 0) + 1 })
          .eq('id', conceptId);
      }
    }
  },

  // ==================== CONCEPT CRUD ====================

  async createConcept(concept: {
    subject_slug: string;
    topic_id?: string; // NULL = General Concept
    title: string;
    description?: string;
    difficulty_level?: 'easy' | 'medium' | 'hard';
    category?: string; // For general concepts
    is_published?: boolean;
  }): Promise<DifficultConcept> {
    // Get max display_order
    const { data: existing } = await supabase
      .from('difficult_concepts')
      .select('display_order')
      .eq('subject_slug', concept.subject_slug)
      .order('display_order', { ascending: false })
      .limit(1);

    const display_order = (existing?.[0]?.display_order || 0) + 1;

    const { data, error } = await supabase
      .from('difficult_concepts')
      .insert({ ...concept, display_order })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create concept');
    return data[0];
  },

  async updateConcept(id: string, updates: Partial<DifficultConcept>): Promise<DifficultConcept> {
    const { data, error } = await supabase
      .from('difficult_concepts')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update concept');
    return data[0];
  },

  async deleteConcept(id: string): Promise<void> {
    const { error } = await supabase
      .from('difficult_concepts')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // ==================== EXPLANATION CRUD ====================

  async createExplanation(explanation: {
    concept_id: string;
    section_title: string;
    content: string;
  }): Promise<ConceptExplanation> {
    const { data: existing } = await supabase
      .from('concept_explanations')
      .select('section_order')
      .eq('concept_id', explanation.concept_id)
      .order('section_order', { ascending: false })
      .limit(1);

    const section_order = (existing?.[0]?.section_order || 0) + 1;

    const { data, error } = await supabase
      .from('concept_explanations')
      .insert({ ...explanation, section_order })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create explanation');
    return data[0];
  },

  async updateExplanation(id: string, updates: Partial<ConceptExplanation>): Promise<ConceptExplanation> {
    const { data, error } = await supabase
      .from('concept_explanations')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update explanation');
    return data[0];
  },

  async deleteExplanation(id: string): Promise<void> {
    const { error } = await supabase
      .from('concept_explanations')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // ==================== VIDEO CRUD ====================

  async createVideo(video: {
    concept_id: string;
    title: string;
    description?: string;
    video_url: string;
    video_type: 'youtube' | 'upload';
    duration_seconds?: number;
    thumbnail_url?: string;
  }): Promise<ConceptVideo> {
    const { data: existing } = await supabase
      .from('concept_videos')
      .select('display_order')
      .eq('concept_id', video.concept_id)
      .order('display_order', { ascending: false })
      .limit(1);

    const display_order = (existing?.[0]?.display_order || 0) + 1;

    const { data, error } = await supabase
      .from('concept_videos')
      .insert({ ...video, display_order })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create video');
    return data[0];
  },

  async updateVideo(id: string, updates: Partial<ConceptVideo>): Promise<ConceptVideo> {
    const { data, error } = await supabase
      .from('concept_videos')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update video');
    return data[0];
  },

  async deleteVideo(id: string): Promise<void> {
    const { error } = await supabase
      .from('concept_videos')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // ==================== KEY POINTS CRUD ====================

  async createKeyPoint(keyPoint: {
    concept_id: string;
    point_text: string;
    point_type: 'tip' | 'warning' | 'important' | 'example';
  }): Promise<ConceptKeyPoint> {
    const { data: existing } = await supabase
      .from('concept_key_points')
      .select('display_order')
      .eq('concept_id', keyPoint.concept_id)
      .order('display_order', { ascending: false })
      .limit(1);

    const display_order = (existing?.[0]?.display_order || 0) + 1;

    const { data, error } = await supabase
      .from('concept_key_points')
      .insert({ ...keyPoint, display_order })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create key point');
    return data[0];
  },

  async updateKeyPoint(id: string, updates: Partial<ConceptKeyPoint>): Promise<ConceptKeyPoint> {
    const { data, error } = await supabase
      .from('concept_key_points')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update key point');
    return data[0];
  },

  async deleteKeyPoint(id: string): Promise<void> {
    const { error } = await supabase
      .from('concept_key_points')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};

// ==================== PAST QUESTIONS TYPES ====================

export interface PastQuestion {
  id: string;
  subject_slug: string;
  topic_id?: string;
  question_type: 'objective' | 'essay';
  question_text: string;
  question_number?: number;
  exam_year?: number;
  marks?: number;
  difficulty_level?: 'easy' | 'medium' | 'hard';
  display_order: number;
  is_published: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
  // Joined data
  topic_title?: string;
  term_name?: string;
  year_name?: string;
  options?: QuestionOption[];
  answers?: QuestionAnswer[];
  videos?: QuestionVideo[];
}

export interface QuestionOption {
  id: string;
  question_id: string;
  option_letter: 'A' | 'B' | 'C' | 'D' | 'E';
  option_text: string;
  is_correct: boolean;
  display_order: number;
  created_at: string;
}

export interface QuestionAnswer {
  id: string;
  question_id: string;
  answer_text: string;
  explanation?: string;
  steps?: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface QuestionVideo {
  id: string;
  question_id: string;
  title: string;
  description?: string;
  video_url: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface TopicWithQuestions {
  topic: SyllabusTopic;
  term_name: string;
  year_name: string;
  objective_count: number;
  essay_count: number;
  total_count: number;
}

// ==================== PAST QUESTIONS SERVICE ====================

export const pastQuestionsService = {
  // Get all questions for a subject grouped by topic
  async getQuestionsByTopic(subjectSlug: string): Promise<TopicWithQuestions[]> {
    // First get the syllabus structure
    const syllabus = await syllabusService.getSyllabusForSubject(subjectSlug);
    
    // Get question counts per topic
    const { data: questions, error } = await supabase
      .from('past_questions')
      .select('topic_id, question_type')
      .eq('subject_slug', subjectSlug)
      .eq('is_published', true);

    if (error) {
      console.error('Error fetching questions:', error);
      return [];
    }

    // Count questions per topic
    const topicCounts: Record<string, { objective: number; essay: number }> = {};
    (questions || []).forEach(q => {
      if (q.topic_id) {
        if (!topicCounts[q.topic_id]) {
          topicCounts[q.topic_id] = { objective: 0, essay: 0 };
        }
        if (q.question_type === 'objective') {
          topicCounts[q.topic_id].objective++;
        } else {
          topicCounts[q.topic_id].essay++;
        }
      }
    });

    // Build result
    const result: TopicWithQuestions[] = [];
    syllabus.forEach(year => {
      year.terms.forEach(term => {
        term.topics.forEach(topic => {
          const counts = topicCounts[topic.id] || { objective: 0, essay: 0 };
          if (counts.objective > 0 || counts.essay > 0) {
            result.push({
              topic,
              term_name: term.name,
              year_name: year.name,
              objective_count: counts.objective,
              essay_count: counts.essay,
              total_count: counts.objective + counts.essay,
            });
          }
        });
      });
    });

    return result;
  },

  // Get questions for a specific topic
  async getQuestionsForTopic(
    topicId: string, 
    questionType?: 'objective' | 'essay'
  ): Promise<PastQuestion[]> {
    let query = supabase
      .from('past_questions')
      .select(`
        *,
        options:past_question_options(*),
        answers:past_question_answers(*),
        videos:past_question_videos(*)
      `)
      .eq('topic_id', topicId)
      .eq('is_published', true)
      .order('exam_year', { ascending: false })
      .order('display_order', { ascending: true });

    if (questionType) {
      query = query.eq('question_type', questionType);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching topic questions:', error);
      return [];
    }

    return (data || []).map(q => ({
      ...q,
      options: (q.options || []).sort((a: QuestionOption, b: QuestionOption) => a.display_order - b.display_order),
      answers: (q.answers || []).sort((a: QuestionAnswer, b: QuestionAnswer) => a.display_order - b.display_order),
      videos: (q.videos || []).sort((a: QuestionVideo, b: QuestionVideo) => a.display_order - b.display_order),
    }));
  },

  // Get a single question by ID with all details
  async getQuestionById(id: string): Promise<PastQuestion | null> {
    const { data, error } = await supabase
      .from('past_questions')
      .select(`
        *,
        options:past_question_options(*),
        answers:past_question_answers(*),
        videos:past_question_videos(*)
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching question:', error);
      return null;
    }

    return {
      ...data,
      options: (data.options || []).sort((a: QuestionOption, b: QuestionOption) => a.display_order - b.display_order),
      answers: (data.answers || []).sort((a: QuestionAnswer, b: QuestionAnswer) => a.display_order - b.display_order),
      videos: (data.videos || []).sort((a: QuestionVideo, b: QuestionVideo) => a.display_order - b.display_order),
    };
  },

  // Get all questions for admin (includes unpublished)
  async getAllQuestionsForAdmin(subjectSlug: string): Promise<PastQuestion[]> {
    const { data, error } = await supabase
      .from('past_questions')
      .select(`
        *,
        options:past_question_options(id),
        answers:past_question_answers(id),
        videos:past_question_videos(id)
      `)
      .eq('subject_slug', subjectSlug)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching admin questions:', error);
      return [];
    }

    // Get topic info
    const topicIds = [...new Set((data || []).map(q => q.topic_id).filter(Boolean))];
    let topicMap: Record<string, { title: string; term_name: string; year_name: string }> = {};
    
    if (topicIds.length > 0) {
      const { data: topics } = await supabase
        .from('syllabus_topics')
        .select(`
          id,
          title,
          term:syllabus_terms(
            name,
            year:syllabus_years(name)
          )
        `)
        .in('id', topicIds);

      (topics || []).forEach((t: any) => {
        topicMap[t.id] = {
          title: t.title,
          term_name: t.term?.name || '',
          year_name: t.term?.year?.name || '',
        };
      });
    }

    return (data || []).map(q => ({
      ...q,
      topic_title: q.topic_id ? topicMap[q.topic_id]?.title : undefined,
      term_name: q.topic_id ? topicMap[q.topic_id]?.term_name : undefined,
      year_name: q.topic_id ? topicMap[q.topic_id]?.year_name : undefined,
    }));
  },

  // Get question stats for a subject
  async getQuestionStats(subjectSlug: string): Promise<{
    total: number;
    objective: number;
    essay: number;
    topicsWithQuestions: number;
  }> {
    const { data, error } = await supabase
      .from('past_questions')
      .select('id, topic_id, question_type')
      .eq('subject_slug', subjectSlug)
      .eq('is_published', true);

    if (error) {
      console.error('Error fetching stats:', error);
      return { total: 0, objective: 0, essay: 0, topicsWithQuestions: 0 };
    }

    const questions = data || [];
    const topicIds = new Set(questions.map(q => q.topic_id).filter(Boolean));

    return {
      total: questions.length,
      objective: questions.filter(q => q.question_type === 'objective').length,
      essay: questions.filter(q => q.question_type === 'essay').length,
      topicsWithQuestions: topicIds.size,
    };
  },

  // Create a new question
  async createQuestion(question: {
    subject_slug: string;
    topic_id?: string;
    question_type: 'objective' | 'essay';
    question_text: string;
    question_number?: number;
    exam_year?: number;
    marks?: number;
    difficulty_level?: 'easy' | 'medium' | 'hard';
    is_published?: boolean;
  }): Promise<PastQuestion> {
    // Get max display order
    const { data: existing } = await supabase
      .from('past_questions')
      .select('display_order')
      .eq('subject_slug', question.subject_slug)
      .order('display_order', { ascending: false })
      .limit(1);

    const display_order = (existing?.[0]?.display_order || 0) + 1;

    const { data, error } = await supabase
      .from('past_questions')
      .insert({ ...question, display_order })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create question');
    return data[0];
  },

  // Update a question
  async updateQuestion(id: string, updates: Partial<PastQuestion>): Promise<PastQuestion> {
    const { data, error } = await supabase
      .from('past_questions')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update question');
    return data[0];
  },

  // Delete a question
  async deleteQuestion(id: string): Promise<void> {
    const { error } = await supabase
      .from('past_questions')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Toggle publish status
  async togglePublish(id: string, isPublished: boolean): Promise<void> {
    const { error } = await supabase
      .from('past_questions')
      .update({ is_published: isPublished })
      .eq('id', id);

    if (error) throw error;
  },

  // Increment view count
  async incrementViewCount(questionId: string): Promise<void> {
    const { data: question } = await supabase
      .from('past_questions')
      .select('view_count')
      .eq('id', questionId)
      .single();
    
    if (question) {
      await supabase
        .from('past_questions')
        .update({ view_count: (question.view_count || 0) + 1 })
        .eq('id', questionId);
    }
  },

  // ==================== OPTIONS CRUD ====================

  async createOption(option: {
    question_id: string;
    option_letter: 'A' | 'B' | 'C' | 'D' | 'E';
    option_text: string;
    is_correct?: boolean;
  }): Promise<QuestionOption> {
    const { data: existing } = await supabase
      .from('past_question_options')
      .select('display_order')
      .eq('question_id', option.question_id)
      .order('display_order', { ascending: false })
      .limit(1);

    const display_order = (existing?.[0]?.display_order || 0) + 1;

    const { data, error } = await supabase
      .from('past_question_options')
      .insert({ ...option, display_order })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create option');
    return data[0];
  },

  async updateOption(id: string, updates: Partial<QuestionOption>): Promise<QuestionOption> {
    const { data, error } = await supabase
      .from('past_question_options')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update option');
    return data[0];
  },

  async deleteOption(id: string): Promise<void> {
    const { error } = await supabase
      .from('past_question_options')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // ==================== ANSWERS CRUD ====================

  async createAnswer(answer: {
    question_id: string;
    answer_text: string;
    explanation?: string;
    steps?: string;
  }): Promise<QuestionAnswer> {
    const { data: existing } = await supabase
      .from('past_question_answers')
      .select('display_order')
      .eq('question_id', answer.question_id)
      .order('display_order', { ascending: false })
      .limit(1);

    const display_order = (existing?.[0]?.display_order || 0) + 1;

    const { data, error } = await supabase
      .from('past_question_answers')
      .insert({ ...answer, display_order })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create answer');
    return data[0];
  },

  async updateAnswer(id: string, updates: Partial<QuestionAnswer>): Promise<QuestionAnswer> {
    const { data, error } = await supabase
      .from('past_question_answers')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update answer');
    return data[0];
  },

  async deleteAnswer(id: string): Promise<void> {
    const { error } = await supabase
      .from('past_question_answers')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // ==================== VIDEOS CRUD ====================

  async uploadVideo(
    questionId: string,
    fileUri: string
  ): Promise<string> {
    console.log('Starting video upload for question:', questionId);
    console.log('File URI:', fileUri);
    
    // Extract file extension from URI or default to mp4
    const uriParts = fileUri.split('.');
    let fileExt = uriParts.length > 1 ? uriParts.pop()?.toLowerCase() : 'mp4';
    
    // Normalize extension - MOV and mp4 are both acceptable
    if (fileExt === 'mov') {
      // Keep MOV but set proper content type
      fileExt = 'mov';
    }
    
    const fileName = `${questionId}/${Date.now()}.${fileExt}`;
    console.log('Uploading as:', fileName);

    // Fetch the file
    const response = await fetch(fileUri);
    if (!response.ok) {
      throw new Error(`Failed to fetch video file: ${response.status}`);
    }
    
    const blob = await response.blob();
    console.log('Blob size:', blob.size, 'bytes');
    
    if (blob.size === 0) {
      throw new Error('Video file is empty');
    }

    // Determine proper content type
    let contentType = 'video/mp4';
    if (fileExt === 'mov') {
      contentType = 'video/quicktime';
    } else if (fileExt === 'webm') {
      contentType = 'video/webm';
    }

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('question-videos')
      .upload(fileName, blob, {
        contentType,
        upsert: true, // Overwrite if exists
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }
    
    console.log('Upload successful:', uploadData);

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('question-videos')
      .getPublicUrl(fileName);

    console.log('Public URL:', publicUrl);
    
    // Verify the file is accessible
    try {
      const verifyResponse = await fetch(publicUrl, { method: 'HEAD' });
      console.log('Verify response status:', verifyResponse.status);
      if (!verifyResponse.ok) {
        console.warn('Video may not be publicly accessible');
      }
    } catch (e) {
      console.warn('Could not verify video URL:', e);
    }

    return publicUrl;
  },

  async createVideo(video: {
    question_id: string;
    title: string;
    description?: string | null;
    video_url: string;
    thumbnail_url?: string | null;
    display_order?: number;
  }): Promise<QuestionVideo> {
    const { data: existing } = await supabase
      .from('past_question_videos')
      .select('display_order')
      .eq('question_id', video.question_id)
      .order('display_order', { ascending: false })
      .limit(1);

    const display_order = video.display_order || (existing?.[0]?.display_order || 0) + 1;

    const { data, error } = await supabase
      .from('past_question_videos')
      .insert({ ...video, display_order })
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create video');
    return data[0];
  },

  async updateVideo(id: string, updates: Partial<QuestionVideo>): Promise<QuestionVideo> {
    const { data, error } = await supabase
      .from('past_question_videos')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update video');
    return data[0];
  },

  async deleteVideo(id: string): Promise<void> {
    // Get video URL to delete from storage
    const { data: video } = await supabase
      .from('past_question_videos')
      .select('video_url')
      .eq('id', id)
      .single();

    if (video?.video_url) {
      // Extract path from URL
      const urlParts = video.video_url.split('/question-videos/');
      if (urlParts.length > 1) {
        await supabase.storage.from('question-videos').remove([urlParts[1]]);
      }
    }

    const { error } = await supabase
      .from('past_question_videos')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};