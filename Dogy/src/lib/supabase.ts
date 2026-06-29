import { createBrowserClient } from '@supabase/ssr'

// The environment variables are sourced from the .env file.
// Make sure they are correct.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL and Anon Key must be defined in .env file');
}

// Initialize the Supabase client.
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
