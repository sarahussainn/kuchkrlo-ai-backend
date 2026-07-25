// Connect to Supabase database
const { createClient } = require('@supabase/supabase-js');

// Get credentials from .env file
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

// Create and export the connection
const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;