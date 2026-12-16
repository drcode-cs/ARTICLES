"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Job } from "@/lib/jobs";

type Props = {
  jobs: Job[];
};

export default function JobsBrowser({ jobs }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Jobs");
  const [country, setCountry] = useState("All Countries");
  const [employment, setEmployment] = useState("All Types");

  const countries = useMemo(
    () =>
      Array.from(
        new Set(jobs.map((job) => job.country).filter(Boolean))
      ).sort(),
    [jobs]
  );

  const employmentTypes = useMemo(
    () =>
      Array.from(
        new Set(
          jobs.map((job) => job.employment_type).filter(Boolean)
        )
      ).sort(),
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesSearch =
        !term ||
        [
          job.title,
          job.company,
          job.country,
          job.location ?? "",
          job.category,
        ]
          .join(" ")
          .toLowerCase()
          .includes(term);

      const matchesCategory =
        category === "All Jobs" || job.category === category;

      const matchesCountry =
        country === "All Countries" || job.country === country;

      const matchesEmployment =
        employment === "All Types" ||
        job.employment_type === employment;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesCountry &&
        matchesEmployment
      );
    });
  }, [jobs, search, category, country, employment]);

  return (
    <section className="jobs-browser">
      <div className="jobs-search">
        <input
          type="search"
          placeholder="Search jobs, companies or countries..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search jobs"
        />
      </div>

      <div className="jobs-filters">
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
        >
          <option>All Jobs</option>
          <option>International</option>
          <option>Pakistan</option>
          <option>Remote</option>
          <option>Internship</option>
        </select>

        <select
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          aria-label="Filter by country"
        >
          <option>All Countries</option>
          {countries.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          value={employment}
          onChange={(event) => setEmployment(event.target.value)}
          aria-label="Filter by employment type"
        >
          <option>All Types</option>
          {employmentTypes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <p className="jobs-results">
        Showing {filteredJobs.length} of {jobs.length} jobs
      </p>

      {filteredJobs.length === 0 ? (
        <div className="empty-state">
          <h3>No jobs found</h3>
          <p>
            Try changing your search or filters. New opportunities
            will appear here when published.
          </p>
        </div>
      ) : (
        <div className="jobs-grid">
          {filteredJobs.map((job) => (
            <article className="job-card" key={job.id}>
              <div className="job-card-top">
                <span className="job-category">
                  {job.category}
                </span>
                <span className="job-type">
                  {job.employment_type}
                </span>
              </div>

              <h2>
                <Link href={`/jobs/${job.slug}`}>
                  {job.title}
                </Link>
              </h2>

              <p className="job-company">{job.company}</p>

              <div className="job-meta">
                <span>
                  <strong>Country:</strong> {job.country}
                </span>

                {job.location && (
                  <span>
                    <strong>Location:</strong> {job.location}
                  </span>
                )}

                <span>
                  <strong>Work mode:</strong> {job.work_mode}
                </span>

                {job.salary && (
                  <span>
                    <strong>Salary:</strong> {job.salary}
                  </span>
                )}
              </div>

              {job.deadline && (
                <p className="job-deadline">
                  Application deadline: {job.deadline}
                </p>
              )}

              <Link
                className="btn btn-outline"
                href={`/jobs/${job.slug}`}
              >
                View Details →
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}