import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_ANON_KEY
// ou SUPABASE_ANON_KEY pour MVP local

export const supabase = createClient(supabaseUrl, supabaseKey)
