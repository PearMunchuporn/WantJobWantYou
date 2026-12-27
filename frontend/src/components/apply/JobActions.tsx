"use client";

import { ErrorText } from "@/components/FormCard";
import { useMyJobs } from "@/components/jobs/MyJobsProvider";
import { useApply } from "./ApplyProvider";

export default function JobActions() {
  const { job, application, start } = useApply();
  const { savedJobs, toggleSaved, error } = useMyJobs();
  const saved = savedJobs?.some((item) => item.id === job.id) ?? false;
  const applied = application !== null && application.status !== "withdrawn";
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          aria-pressed={saved}
          onClick={() => toggleSaved(job.id)}
          className="flex min-h-11 items-center gap-2.5 rounded-lg border-[1.5px] border-navy px-5 font-medium text-navy hover:bg-blue-100/50  duration-500 "
        >
          <svg aria-hidden="true" width="15" height="19" viewBox="0 0 18 22" stroke="currentColor" strokeWidth="2" className={saved ? "fill-current" : "fill-none"}>
            <path d="M2 1.5h14v18.5l-7-5.5-7 5.5z" />
          </svg>
          {saved ? "Saved" : "Save job"}
        </button>
        {job.status === "open" && !applied && (
          <button type="button" onClick={start} className="min-h-11 rounded-lg bg-navy px-7 font-medium text-white hover:bg-blue-900">
            Apply
          </button>
        )}
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}