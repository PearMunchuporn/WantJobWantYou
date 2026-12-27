import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import ApplyPanel from "@/components/apply/ApplyPanel";
import ApplyProvider from "@/components/apply/ApplyProvider";
import JobActions from "@/components/apply/JobActions";
import JobText from "@/components/apply/JobText";
import MyJobsProvider from "@/components/jobs/MyJobsProvider";
import ViewedMarker from "@/components/jobs/ViewedMarker";
import type { JobDetail } from "@/lib/applications";
import { postedText, workLabel } from "@/lib/jobs";

const JOB_URL = process.env.JOB_URL ?? "http://127.0.0.1:8014";

type Props = { params: Promise<{ id: string }> };

const loadJob = cache(async (id: string): Promise<JobDetail | null> => {
  if (!/^\d{1,9}$/.test(id)) notFound();
  let response: Response;
  try {
    response = await fetch(`${JOB_URL}/jobs/${id}`, { cache: "no-store" });
  } catch {
    return null;
  }
  if (response.status === 404) notFound();
  return response.ok ? response.json() : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await loadJob((await params).id);
  if (!job) return { title: "Job | WantJob WantYou" };
  return { title: `${job.title} at ${job.company.name} | WantJob WantYou`, description: job.description };
}

export default async function JobPage({ params }: Props) {
  const job = await loadJob((await params).id);
  if (!job) {
    return (
      <main className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
        <p role="alert">The job could not be loaded. Please refresh the page.</p>
      </main>
    );
  }
  return (
    <MyJobsProvider>
      <ApplyProvider key={job.id} job={job}>
        <ViewedMarker jobId={job.id} />
        <main className="mx-auto max-w-[1180px] px-4 pt-4 pb-16 md:px-8">
          <Link href="/" className="inline-flex min-h-11 items-center underline hover:font-medium">
            Back to jobs
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-neutral-400 pb-6">
            <div className="min-w-0 break-words">
              <h1 className="text-[27px] leading-tight font-semibold md:text-[32px]">{job.title}</h1>
              <p className="mt-1 mb-2 text-[19px]">{job.company.name}</p>
              <p>
                {job.job_type}, {workLabel(job.work_type)}, {job.level} level
              </p>
              <p>{job.location}</p>
              {job.salary_min === null || job.salary_max === null ? (
                <p className="mt-1 inline-block rounded bg-neutral-200 px-2.5 py-0.5 text-[15px]">Salary not disclosed</p>
              ) : (
                <p>
                  Salary {job.salary_min.toLocaleString("en")} - {job.salary_max.toLocaleString("en")} THB
                </p>
              )}
              <p suppressHydrationWarning className="mt-1 text-sm text-neutral-600">
                Posted {postedText(job.created_at).toLowerCase()}
              </p>
            </div>
            <JobActions />
          </div>
          <div className="grid items-start gap-x-11 gap-y-8 pt-7 lg:grid-cols-[minmax(0,1fr)_410px]">
            <JobText job={job} />
            <ApplyPanel />
          </div>
        </main>
      </ApplyProvider>
    </MyJobsProvider>
  );
}