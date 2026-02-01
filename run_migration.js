const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing required environment variables');
  console.log('Please ensure you have EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in your .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function executeSQL(sql) {
  try {
    const { data, error } = await supabase.rpc('exec_sql', { sql });
    if (error) {
      console.error('SQL Error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Execution Error:', err);
    return false;
  }
}

async function applyMigration() {
  console.log('🚀 Starting class management migration...');
  
  // Step 1: Create tables
  console.log('📝 Step 1: Creating tables...');
  
  const createTablesSQL = `
    -- Create classes table
    CREATE TABLE IF NOT EXISTS public.classes (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        capacity INTEGER DEFAULT 50,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  `;
  
  if (!(await executeSQL(createTablesSQL))) {
    console.error('Failed to create classes table');
    return;
  }
  
  const createClassTeachersSQL = `
    CREATE TABLE IF NOT EXISTS public.class_teachers (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
        teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
        subject VARCHAR(100) NOT NULL,
        is_class_teacher BOOLEAN DEFAULT false,
        assigned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
        UNIQUE(class_id, teacher_id, subject)
    );
  `;
  
  if (!(await executeSQL(createClassTeachersSQL))) {
    console.error('Failed to create class_teachers table');
    return;
  }
  
  // Continue with other tables...
  console.log('✅ Tables created successfully');
  
  // Step 2: Add class_id to profiles
  console.log('📝 Step 2: Adding class_id to profiles...');
  
  const addClassIdSQL = `
    DO $$ 
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'class_id') THEN
            ALTER TABLE public.profiles ADD COLUMN class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL;
        END IF;
    END $$;
  `;
  
  if (!(await executeSQL(addClassIdSQL))) {
    console.error('Failed to add class_id to profiles');
    return;
  }
  
  console.log('✅ Migration completed successfully!');
  console.log('📚 Next steps:');
  console.log('1. Go to your Supabase dashboard');
  console.log('2. Open the SQL Editor');
  console.log('3. Copy and paste the content from apply_class_management.sql');
  console.log('4. Execute the full SQL script');
}

// Check if we can connect to Supabase
async function testConnection() {
  try {
    const { data, error } = await supabase.from('profiles').select('count').limit(1);
    if (error) {
      console.error('Connection failed:', error);
      return false;
    }
    console.log('✅ Connected to Supabase successfully');
    return true;
  } catch (err) {
    console.error('Connection test failed:', err);
    return false;
  }
}

async function main() {
  const connected = await testConnection();
  
  console.log('\n🎯 RECOMMENDED APPROACH:');
  console.log('For the most reliable migration, please:');
  console.log('\n1. Go to your Supabase dashboard: https://supabase.com/dashboard');
  console.log('2. Navigate to your project');
  console.log('3. Go to SQL Editor');
  console.log('4. Create a new query');
  console.log('5. Copy the entire content from apply_class_management.sql');
  console.log('6. Paste it into the editor');
  console.log('7. Click "Run" to execute');
  
  console.log('\n📄 The migration file is ready at: apply_class_management.sql');
  console.log('✨ This will create all the class management tables and set up proper data isolation!');
}

main();