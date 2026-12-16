
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import type { Job, JobCategory } from "@/lib/jobs";

type JobForm = {
  title: string;
  slug: string;
  company: string;
  category: JobCategory;
  country: string;
  location: string;
  employment_type: string;
  work_mode: string;
  salary: string;
  deadline: string;
  description: string;
  apply_url: string;
  status: "draft" | "published";
};

const emptyForm: JobForm = {
  title: "",
  slug: "",
  company: "",
  category: "International",
  country: "",
  location: "",
  employment_type: "Full-time",
  work_mode: "On-site",
  salary: "",
  deadline: "",
  description: "",
  apply_url: "",
  status: "draft",
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminJobsPage() {
  const router = useRouter();

  const supabase = useMemo(
    () => getSupabase() as any,
    []
  );

  const [jobs, setJobs] = useState<Job[]>([]);
  const [form, setForm] = useState<JobForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  const showMessage = (
    text: string,
    type: "success" | "error"
  ) => {
    setMessage(text);
    setMessageType(type);
  };

  const loadJobs = useCallback(async () => {
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      showMessage(error.message, "error");
      return;
    }

    setJobs((data ?? []) as Job[]);
  }, [supabase]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const { data, error } =
          await supabase.auth.getSession();

        if (error) throw error;

        const session = data.session;

        if (!session) {
          router.replace("/admin");
          return;
        }

        if (
          session.user.app_metadata?.role !== "admin"
        ) {
          if (active) {
            showMessage(
              "This account is not authorized as an administrator.",
              "error"
            );
          }
          return;
        }

        if (!active) return;

        setAuthorized(true);

        const { data: rows, error: jobsError } =
          await supabase
            .from("jobs")
            .select("*")
            .order("created_at", { ascending: false });

        if (jobsError) throw jobsError;

        if (active) {
          setJobs((rows ?? []) as Job[]);
        }
      } catch (error) {
        if (active) {
          showMessage(
            error instanceof Error
              ? error.message
              : "Unable to load jobs admin panel.",
            "error"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  function updateField<K extends keyof JobForm>(
    key: K,
    value: JobForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setMessageType("");
  }

  function editJob(job: Job) {
    setEditingId(job.id);

    setForm({
      title: job.title,
      slug: job.slug,
      company: job.company,
      category: job.category,
      country: job.country,
      location: job.location ?? "",
      employment_type: job.employment_type,
      work_mode: job.work_mode,
      salary: job.salary ?? "",
      deadline: job.deadline ?? "",
      description: job.description,
      apply_url: job.apply_url,
      status: job.status,
    });

    setMessage("");
    setMessageType("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function saveJob(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    const title = form.title.trim();
    const slug = makeSlug(form.slug || title);
    const company = form.company.trim();
    const country = form.country.trim();
    const applyUrl = form.apply_url.trim();

    if (!title || !slug || !company || !country) {
      showMessage(
        "Please complete all required fields.",
        "error"
      );
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      showMessage(
        "Please enter a valid URL slug.",
        "error"
      );
      return;
    }

    try {
      const parsedUrl = new URL(applyUrl);

      if (parsedUrl.protocol !== "https:") {
        showMessage(
          "Application URL must use HTTPS.",
          "error"
        );
        return;
      }
    } catch {
      showMessage(
        "Please enter a valid application URL.",
        "error"
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title,
        slug,
        company,
        category: form.category,
        country,
        location: form.location.trim() || null,
        employment_type: form.employment_type,
        work_mode: form.work_mode,
        salary: form.salary.trim() || null,
        deadline: form.deadline || null,
        description: form.description,
        apply_url: applyUrl,
        status: form.status,
        updated_at: new Date().toISOString(),
      };

      let error;

      if (editingId) {
        const result = await supabase
          .from("jobs")
          .update(payload)
          .eq("id", editingId);

        error = result.error;
      } else {
        const result = await supabase
          .from("jobs")
          .insert(payload);

        error = result.error;
      }

      if (error) throw error;

      showMessage(
        editingId
          ? "Job updated successfully."
          : "Job created successfully.",
        "success"
      );

      setForm(emptyForm);
      setEditingId(null);

      await loadJobs();
      router.refresh();
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Unable to save job.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteJob(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this job?"
    );

    if (!confirmed) return;

    setMessage("");
    setMessageType("");

    const { error } = await supabase
      .from("jobs")
      .delete()
      .eq("id", id);

    if (error) {
      showMessage(error.message, "error");
      return;
    }

    if (editingId === id) {
      resetForm();
    }

    showMessage("Job deleted successfully.", "success");

    await loadJobs();
    router.refresh();
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      showMessage(error.message, "error");
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="container page-section">
        <p>Loading jobs admin panel...</p>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="container page-section">
        <h1>Jobs Admin</h1>

        <p>
          {message || "Administrator access required."}
        </p>

        <Link href="/admin" className="btn btn-outline">
          Back to Admin
        </Link>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <header className="admin-jobs-header">
        <div>
          <p className="eyebrow">EDUPATH CMS</p>

          <h1>Manage Jobs & Internships</h1>

          <p>
            Create, edit, publish and manage career
            opportunities.
          </p>
        </div>

        <div className="admin-jobs-actions">
          <Link href="/admin" className="btn btn-outline">
            Back to Admin
          </Link>

          <button
            type="button"
            className="btn btn-outline"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      {message && (
        <p
          className="admin-message"
          role="status"
          style={{
            borderColor:
              messageType === "error"
                ? "#dc6464"
                : "#4a9b69",
          }}
        >
          {message}
        </p>
      )}

      <section className="admin-job-form">
        <h2>
          {editingId ? "Edit Job" : "Add New Job"}
        </h2>

        <form onSubmit={saveJob}>
          <div className="admin-job-fields">
            <label>
              Job Title *
              <input
                required
                value={form.title}
                onChange={(event) => {
                  const title = event.target.value;

                  setForm((current) => ({
                    ...current,
                    title,
                    slug: editingId
                      ? current.slug
                      : makeSlug(title),
                  }));
                }}
                placeholder="Software Engineer"
              />
            </label>

            <label>
              URL Slug *
              <input
                required
                value={form.slug}
                onChange={(event) =>
                  updateField(
                    "slug",
                    makeSlug(event.target.value)
                  )
                }
                placeholder="software-engineer"
              />
            </label>

            <label>
              Company *
              <input
                required
                value={form.company}
                onChange={(event) =>
                  updateField("company", event.target.value)
                }
                placeholder="Company name"
              />
            </label>

            <label>
              Category *
              <select
                value={form.category}
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target.value as JobCategory
                  )
                }
              >
                <option value="International">
                  International
                </option>
                <option value="Pakistan">Pakistan</option>
                <option value="Remote">Remote</option>
                <option value="Internship">Internship</option>
              </select>
            </label>

            <label>
              Country *
              <input
                required
                value={form.country}
                onChange={(event) =>
                  updateField("country", event.target.value)
                }
                placeholder="Germany"
              />
            </label>

            <label>
              Location
              <input
                value={form.location}
                onChange={(event) =>
                  updateField("location", event.target.value)
                }
                placeholder="Berlin"
              />
            </label>

            <label>
              Employment Type *
              <select
                value={form.employment_type}
                onChange={(event) =>
                  updateField(
                    "employment_type",
                    event.target.value
                  )
                }
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
                <option>Temporary</option>
              </select>
            </label>

            <label>
              Work Mode *
              <select
                value={form.work_mode}
                onChange={(event) =>
                  updateField("work_mode", event.target.value)
                }
              >
                <option>On-site</option>
                <option>Remote</option>
                <option>Hybrid</option>
              </select>
            </label>

            <label>
              Salary
              <input
                value={form.salary}
                onChange={(event) =>
                  updateField("salary", event.target.value)
                }
                placeholder="€40,000 - €50,000 per year"
              />
            </label>

            <label>
              Application Deadline
              <input
                type="date"
                value={form.deadline}
                onChange={(event) =>
                  updateField("deadline", event.target.value)
                }
              />
            </label>

            <label className="admin-job-full">
              Application URL *
              <input
                type="url"
                required
                value={form.apply_url}
                onChange={(event) =>
                  updateField("apply_url", event.target.value)
                }
                placeholder="https://company.com/careers"
              />
            </label>

            <label className="admin-job-full">
              Job Description *
              <textarea
                required
                rows={10}
                value={form.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value
                  )
                }
                placeholder="Write job description, responsibilities and requirements..."
              />
            </label>

            <label>
              Publishing Status
              <select
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as "draft" | "published"
                  )
                }
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
          </div>

          <div className="admin-job-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Job"
                  : "Create Job"}
            </button>

            <button
              type="button"
              className="btn btn-outline"
              onClick={resetForm}
            >
              Clear Form
            </button>
          </div>
        </form>
      </section>

      <section className="admin-job-list">
        <h2>Existing Jobs ({jobs.length})</h2>

        {jobs.length === 0 ? (
          <p>No jobs have been added yet.</p>
        ) : (
          <div className="admin-job-table-wrap">
            <table className="admin-job-table">
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Company</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>{job.title}</td>
                    <td>{job.company}</td>
                    <td>{job.category}</td>
                    <td>{job.status}</td>

                    <td>
                      <div className="admin-job-row-actions">
                        <button
                          type="button"
                          onClick={() => editJob(job)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteJob(job.id)}
                        >
                          Delete
                        </button>

                        {job.status === "published" && (
                          <Link href={`/jobs/${job.slug}`}>
                            View
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
