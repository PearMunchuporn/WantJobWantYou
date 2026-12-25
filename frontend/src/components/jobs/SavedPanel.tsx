"use client";

import Link from "next/link";
import { useMyJobs } from "./MyJobsProvider";

export default function SavedPanel() {
  const { savedJobs } = useMyJobs();
  if (!savedJobs) return null;
  return (
    <aside className="w-full shrink-0 px-4 pb-12 xl:w-80 xl:py-8 xl:pr-8 xl:pl-0">
      <h2 className="mb-3.5 text-lg font-medium">Saved Jobs ({savedJobs.length})</h2>
      {savedJobs.length === 0 && (
        <p className="text-sm text-neutral-600">Press the bookmark on a job to save it.</p>
      )}
      {savedJobs.slice(0, 3).map((job) => (
        <Link
          key={job.id}
          href={`/jobs/${job.id}`}
          className="mb-3 block rounded-[10px] border border-neutral-400 px-4 py-3.5 text-[15px] hover:border-navy"
        >
          <span className="block font-semibold">{job.title}</span>
          <span className="block">{job.company.name}</span>
          <span className="block">{job.job_type}</span>
        </Link>
      ))}
      {savedJobs.length > 3 && (
        <Link href="/saved" className="flex min-h-11 items-center underline">
          View all {savedJobs.length}
        </Link>
      )}
    </aside>
  );
}