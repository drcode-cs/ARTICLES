import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobBySlug } from "@/lib/jobs";

type Props = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 60;

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  if (!job) {
    return {
      title: "Job Not Found | EduPath",
    };
  }

  return {
    title: `${job.title} at ${job.company} | EduPath`,
    description: `${job.title} opportunity at ${job.company} in ${job.country}.`,
  };
}

export default async function JobDetailsPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  return (
    <main className="container page-section">
      <p className="eyebrow">CAREER OPPORTUNITY</p>

      <div className="job-detail-layout">
        <article className="job-detail-content">
          <Link href="/jobs" className="back-link">
            ← Back to all jobs
          </Link>

          <span className="job-category">{job.category}</span>

          <h1>{job.title}</h1>

          <p className="job-company">
            {job.company}
          </p>

          <div className="job-meta">
            <p>
              <strong>Country:</strong> {job.country}
            </p>

            {job.location && (
              <p>
                <strong>Location:</strong> {job.location}
              </p>
            )}

            <p>
              <strong>Employment type:</strong>{" "}
              {job.employment_type}
            </p>

            <p>
              <strong>Work mode:</strong> {job.work_mode}
            </p>

            {job.salary && (
              <p>
                <strong>Salary:</strong> {job.salary}
              </p>
            )}

            {job.deadline && (
              <p>
                <strong>Application deadline:</strong>{" "}
                {job.deadline}
              </p>
            )}
          </div>

          <h2>Job Description</h2>

          <div className="job-description">
            {job.description.split(/\r?\n/).map((line, index) => (
              <p key={index}>{line || "\u00A0"}</p>
            ))}
          </div>

          <a
            className="btn btn-primary"
            href={job.apply_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Apply Now →
          </a>
        </article>
      </div>
    </main>
  );
}