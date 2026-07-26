import { createClient } from '@supabase/supabase-js';

const metaEnv = (import.meta as any).env || {};
const supabaseUrl = String(metaEnv.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = String(metaEnv.VITE_SUPABASE_ANON_KEY || '').trim();

const hasExpectedShape = (value: string) => value.startsWith('https://') || value.startsWith('http://');

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  hasExpectedShape(supabaseUrl) &&
  supabaseAnonKey.length > 20 &&
  !supabaseUrl.includes('your-supabase-project') &&
  !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        flowType: 'pkce',
      },
    })
  : null;
