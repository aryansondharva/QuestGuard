import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
export const hasSupabaseEnv = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = hasSupabaseEnv
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null;

// Types
export interface User {
  id: string;
  email: string;
  wallet_address: string | null;
  role: string;
  created_at: string;
}

export interface Credential {
  id: string;
  user_id: string;
  uid: string;
  name: string;
  course: string;
  institute: string;
  created_at: string;
}

export interface Employer {
  id: string;
  name: string;
  wallet: string | null;
  created_at: string;
}

export interface Rating {
  id: string;
  employer_id: string;
  rating: number;
  review: string | null;
  created_at: string;
}
