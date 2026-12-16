
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

export type Article = {
  id: string;
  title: string;
  slug: string;
  category: 'Scholarships' | 'Tech Awareness' | 'Study Visas';
  excerpt: string | null;
  cover_image: string | null;
  content: string;
  apply_label: string | null;
  apply_url: string | null;
  status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      articles: {
        Row: Article;
        Insert: {
          id?: string;
          title: string;
          slug: string;
          category: Article['category'];
          excerpt?: string | null;
          cover_image?: string | null;
          content?: string;
          apply_label?: string | null;
          apply_url?: string | null;
          status?: Article['status'];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          category?: Article['category'];
          excerpt?: string | null;
          cover_image?: string | null;
          content?: string;
          apply_label?: string | null;
          apply_url?: string | null;
          status?: Article['status'];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let supabase: SupabaseClient<Database> | null = null;

export function getSupabase(): SupabaseClient<Database> {
  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local / Vercel Environment Variables.'
    );
  }

  if (!supabase) {
    supabase = createClient<Database>(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return supabase;
}
