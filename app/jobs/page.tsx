import type { Metadata } from "next";
import { getJobs } from "@/lib/jobs";
import JobsBrowser from "@/components/JobsBrowser";

export const metadata: Metadata = {
  title: "Jobs & Internships | EduPath",
  description:
    "Explore international jobs, Pakistan jobs, remote opportunities and internships with EduPath.",
};

export const revalidate = 60;

export default async function JobsPage() {
  const jobs = await getJobs();

  return (
    <main className="container page-section">
      <header className="page-header">
        <p className="eyebrow">CAREER OPPORTUNITIES</p>

        <h1>Jobs & Internships</h1>

        <p>
          Discover international careers, Pakistan job
          opportunities, remote positions and internships.
        </p>
      </header>

      <JobsBrowser jobs={jobs} />
    </main>
  );
}