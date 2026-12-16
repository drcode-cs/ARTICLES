import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let supabase: ReturnType<typeof createClient> | null = null;

export function getSupabase() {
  if (!url || !key) throw new Error('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local / Vercel Environment Variables.');
  // Reuse one browser client so auth state and its storage listener stay consistent.
  if (!supabase) {
    supabase = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  }
  return supabase;
}

export type Article = {
  id: string; title: string; slug: string; category: 'Scholarships' | 'Tech Awareness' | 'Study Visas';
  excerpt: string | null; cover_image: string | null; content: string; apply_label: string | null;
  apply_url: string | null; status: 'draft' | 'published'; created_at: string; updated_at: string;
};
