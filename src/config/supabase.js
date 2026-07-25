// =============================================
// SUPABASE CONFIGURATION
// Connects to Supabase using Service Role Key
// =============================================

// Import Supabase client library
const { createClient } = require('@supabase/supabase-js');

// Get credentials from .env file
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY; // ← SERVICE ROLE KEY (bypasses RLS!)

// Create the Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

// Export the client so other files can use it
module.exports = supabase;