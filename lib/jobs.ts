import { createClient } from "@supabase/supabase-js";

export type JobCategory =
  | "International"
  | "Pakistan"
  | "Remote"
  | "Internship";

export type Job = {
  id: string;
  title: string;
  slug: string;
  company: string;
  category: JobCategory;
  country: string;
  location: string | null;
  employment_type: string;
  work_mode: string;
  salary: string | null;
  deadline: string | null;
  description: string;
  apply_url: string;
  status: "draft" | "published";
  created_at: string;
  updated_at: string;
};

function getJobsClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key);
}

export async function getJobs(): Promise<Job[]> {
  const supabase = getJobsClient();

  if (!supabase) return [];

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Jobs fetch error:", error.message);
    return [];
  }

  return (data ?? []) as Job[];
}

export async function getJobBySlug(
  slug: string
): Promise<Job | null> {
  const supabase = getJobsClient();

  if (!supabase) return null;

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Single job fetch error:", error.message);
    return null;
  }

  return data as Job | null;
}