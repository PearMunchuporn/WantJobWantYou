"use client";

import Link from "next/link";
import { postedText, workLabel, type Job } from "@/lib/jobs";
import { useMyJobs } from "./MyJobsProvider";

export default function JobCard({ job }: { job: Job }) {
  const { savedJobs, viewed, toggleSaved } = useMyJobs();
  const saved = savedJobs?.some((item) => item.id === job.id) ?? false;
  return (
    <li className="relative mb-3.5 rounded-[10px] border border-neutral-400 py-4 pr-16 pl-5 text-[15px] hover:border-navy">
      <div>
        <h2 className="text-lg leading-snug font-semibold">
          <Link href={`/jobs/${job.id}`} className="after:absolute after:inset-0 after:rounded-[10px] hover:underline">
            {job.title}
          </Link>
        </h2>
        <p className="text-base">{job.company.name}</p>
        <p>
          {job.job_type}, {workLabel(job.work_type)}
        </p>
        <p>{job.location}</p>
        {job.salary_min === null || job.salary_max === null ? (
          <p className="mt-1 inline-block rounded bg-neutral-200 px-2.5 py-0.5 text-sm">Salary not disclosed</p>
        ) : (
          <p>
            Salary {job.salary_min.toLocaleString("en")} - {job.salary_max.toLocaleString("en")} THB
          </p>
        )}
        <p className="mt-1 flex gap-4 text-sm text-neutral-600">
          <span suppressHydrationWarning>{postedText(job.created_at)}</span>
          {viewed.includes(job.id) && <span className="font-semibold text-navy">Viewed</span>}
        </p>
      </div>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={`Save ${job.title} at ${job.company.name}`}
        onClick={() => toggleSaved(job.id)}
        className="absolute right-3 bottom-2 z-10 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-yellow-500/20"
      >
        <svg aria-hidden="true" width="18" height="22" viewBox="0 0 18 22" stroke="currentColor" strokeWidth="1.8" className={`text-navy ${saved ? "fill-current" : "fill-none"}`}>
          <path d="M2 1.5h14v18.5l-7-5.5-7 5.5z" />
        </svg>
      </button>
    </li>
  );
}