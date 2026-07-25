// LOAD THE .ENV FILE SO WE CAN USE SECRET KEYS
require('dotenv').config();

// IMPORT THE SUPABASE CLIENT LIBRARY TO CONNECT TO SUPABASE
// This gives us functions to talk to our database
const { createClient } = require('@supabase/supabase-js');

// GET THE SUPABASE URL FROM OUR .ENV FILE
// This is like the address of our Supabase project
const supabaseUrl = process.env.SUPABASE_URL;

// GET THE ANON KEY FROM OUR .ENV FILE
// This is like a password that allows us to read data
const supabaseKey = process.env.SUPABASE_ANON_KEY;

// PRINT THE URL TO THE CONSOLE SO WE CAN SEE IT
// This helps us debug if something goes wrong
console.log('Testing Supabase connection...');

// PRINT THE URL TO CHECK IF IT'S CORRECT
console.log('URL:', supabaseUrl);

// CHECK IF THE KEY EXISTS AND TELL US
// If it says 'NO', our .env file is missing the key
console.log('Key exists:', supabaseKey ? 'YES' : 'NO');

// CREATE AN ASYNC FUNCTION TO TEST THE CONNECTION
// Async means it can wait for the database to respond
async function testConnection() {
    try {
        // CREATE A CONNECTION TO SUPABASE
        // Think of this as dialing Supabase's phone number
        const supabase = createClient(supabaseUrl, supabaseKey);
        
        // TRY TO GET DATA FROM THE 'users' TABLE
        // .from('users') - Which table to look at
        // .select('*') - Get all columns
        // .limit(1) - Only get 1 row (for testing)
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .limit(1);
        
        // CHECK IF THERE WAS AN ERROR
        // If error exists, something went wrong
        if (error) {
            // PRINT THE ERROR MESSAGE SO WE CAN FIX IT
            console.log('Error:', error.message);
        } else {
            // IF NO ERROR, CONNECTION WAS SUCCESSFUL
            console.log('Success! Connected to Supabase.');
            
            // SHOW HOW MANY USERS ARE IN THE DATABASE
            console.log('Users in database:', data.length);
        }
    } catch (error) {
        // CATCH ANY OTHER ERRORS THAT MIGHT HAPPEN
        // This catches network errors, timeouts, etc.
        console.log('Connection failed:', error.message);
    }
}

// CALL THE FUNCTION TO RUN THE TEST
// This actually starts the test
testConnection();
