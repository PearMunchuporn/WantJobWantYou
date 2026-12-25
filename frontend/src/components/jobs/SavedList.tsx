"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { ErrorText } from "@/components/FormCard";
import { updateFlow } from "@/lib/flow";
import JobCard from "./JobCard";
import { useMyJobs } from "./MyJobsProvider";

export default function SavedList() {
  const { status } = useAuth();
  const { savedJobs, error } = useMyJobs();

  if (status === "guest") {
    return (
      <Link href="/login" onClick={() => updateFlow({ next: "/saved" })} className="flex min-h-11 items-center underline">
        Please log in first
      </Link>
    );
  }
  return (
    <>
      <h1 className="text-xl font-medium">Saved Jobs</h1>
      {error && <ErrorText>{error}</ErrorText>}
      {!savedJobs && !error && <p className="mt-3">Loading...</p>}
      {savedJobs && (
        <>
          <p role="status" className="mb-3.5 text-[15px] text-neutral-600">
            {savedJobs.length} {savedJobs.length === 1 ? "job" : "jobs"}
          </p>
          {savedJobs.length === 0 && <p>Press the bookmark on a job to save it.</p>}
          <ul>
            {savedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}