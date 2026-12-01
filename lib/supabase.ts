import { createClient } from '@supabase/supabase-js';

const supabaseUrl: string =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://rczigueskhwrysjuhjsl.supabase.co';

const supabaseAnonKey: string =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'sb_publishable_dummy_key';

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);