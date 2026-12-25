"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { ErrorText } from "@/components/FormCard";
import { emptyFilters, homeLink, type Filters, type JobPage } from "@/lib/jobs";
import { rememberFilters } from "@/lib/savedFilters";
import JobCard from "./JobCard";
import { useMyJobs } from "./MyJobsProvider";

const pageLink = "flex min-h-11 items-center underline";

export default function JobList({ result, filters }: { result: JobPage; filters: Filters }) {
  const { status } = useAuth();
  const { error } = useMyJobs();
  const { items, total, undisclosed, page, size } = result;
  const withSalary = undisclosed ? items.filter((job) => job.salary_max !== null) : items;
  const noSalary = undisclosed ? items.filter((job) => job.salary_max === null) : [];
  const pages = Math.ceil(total / size);
  const normalTitle = status === "user" ? "Recommended Jobs" : "Latest Jobs Posted";

  return (
    <>
      <h1 className="text-xl font-medium">{filters.q ? `Results for "${filters.q}"` : normalTitle}</h1>
      <p role="status" className="mb-3.5 text-[15px] text-neutral-600">
        {total} {total === 1 ? "job" : "jobs"}
      </p>
      {error && <ErrorText>{error}</ErrorText>}
      {items.length === 0 && (
        <div className="rounded-[10px] border border-neutral-400 px-5 py-8 text-center">
          <p className="mb-3">No jobs match these choices. Remove a badge or start again.</p>
          <Link
            href="/"
            prefetch={false}
            onClick={() => rememberFilters(emptyFilters(), status === "user")}
            className="inline-flex min-h-11 items-center rounded-lg bg-navy px-6 font-medium text-white"
          >
            Clear search and filters
          </Link>
        </div>
      )}
      {withSalary.length > 0 && (
        <ul>
          {withSalary.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </ul>
      )}
      {noSalary.length > 0 && (
        <>
          <h2 className="mt-6 mb-3.5 flex items-center gap-3 text-[15px] font-semibold after:flex-1 after:border-t after:border-neutral-400">
            No salary shown ({undisclosed})
          </h2>
          <ul>
            {noSalary.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </ul>
        </>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-6">
          {page > 1 && (
            <Link href={homeLink(filters, page - 1)} className={pageLink}>
              Previous
            </Link>
          )}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={homeLink(filters, page + 1)} className={pageLink}>
              Next
            </Link>
          )}
        </nav>
      )}
    </>
  );
}