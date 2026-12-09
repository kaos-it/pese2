const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error('SUPABASE_URL və ya SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY .env faylında tapılmadı.');
}

const keyType = process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SERVICE_ROLE' : 'ANON';
console.log(`Supabase client yaradılır | URL: ${supabaseUrl} | Key: ${keyType}`);

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;
