const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables');
  console.log('Please ensure you have:');
  console.log('- EXPO_PUBLIC_SUPABASE_URL in your .env file');
  console.log('- SUPABASE_SERVICE_ROLE_KEY in your .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function applyMigration() {
  try {
    console.log('🚀 Starting class management migration...');
    
    // Read the SQL migration file
    const migrationSQL = fs.readFileSync(path.join(__dirname, 'apply_class_management.sql'), 'utf8');
    
    // Execute the migration
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL });
    
    if (error) {
      console.error('❌ Migration failed:', error);
      process.exit(1);
    }
    
    console.log('✅ Class management migration completed successfully!');
    console.log('📚 Created tables:');
    console.log('  - classes');
    console.log('  - class_teachers');
    console.log('  - class_schedules');
    console.log('  - class_whatsapp_groups');
    console.log('🔄 Updated profiles table with class_id column');
    console.log('🔒 Applied Row Level Security policies');
    console.log('📊 Inserted sample classes');
    
  } catch (err) {
    console.error('❌ Unexpected error:', err);
    process.exit(1);
  }
}

// Alternative method using direct SQL execution
async function applyMigrationDirect() {
  try {
    console.log('🚀 Starting class management migration (direct SQL)...');
    
    // Read the SQL migration file
    const migrationSQL = fs.readFileSync(path.join(__dirname, 'apply_class_management.sql'), 'utf8');
    
    // Split SQL into individual statements and execute them
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Executing ${statements.length} SQL statements...`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`Executing statement ${i + 1}/${statements.length}...`);
        
        const { error } = await supabase
          .from('_supabase_internal')
          .select('*')
          .limit(0); // This is just to test connection
          
        // Use the REST API directly for DDL statements
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseServiceKey}`,
            'apikey': supabaseServiceKey
          },
          body: JSON.stringify({ sql: statement + ';' })
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`❌ Failed to execute statement ${i + 1}:`, errorText);
          continue; // Continue with next statement
        }
      }
    }
    
    console.log('✅ Class management migration completed!');
    
  } catch (err) {
    console.error('❌ Unexpected error:', err);
    console.log('💡 You may need to run this migration manually in the Supabase SQL editor');
  }
}

// Try the direct approach first
applyMigrationDirect();