import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HomeSidebar } from "@/components/background/Sidebar";
import FilterBadges from "@/components/jobs/FilterBadges";
import FilterSync from "@/components/jobs/FilterSync";
import JobList from "@/components/jobs/JobList";
import MyJobsProvider from "@/components/jobs/MyJobsProvider";
import SavedPanel from "@/components/jobs/SavedPanel";
import { filtersFrom, toQuery, type JobPage } from "@/lib/jobs";
import { FILTERS_COOKIE, filterText, filtersFromText } from "@/lib/savedFilters";

const JOB_URL = process.env.JOB_URL ?? "http://127.0.0.1:8014";

const NOTICES: Record<string, string> = {
  saved: "Your background is saved. You can change it any time in Edit profile.",
  later: "You can add your background any time in Edit profile.",
};

type SearchParams = Record<string, string | string[] | undefined>;

async function loadJobs(query: string): Promise<JobPage | null> {
  try {
    const response = await fetch(`${JOB_URL}/jobs?${query}`, { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const getAll = (name: string) => [params[name] ?? []].flat();
  const filters = filtersFrom({ getAll });
  const page = Math.max(1, Math.floor(Number(getAll("page")[0])) || 1);
  const background = getAll("background")[0] ?? "";
  const notice = NOTICES[background];
  const saved = filtersFromText((await cookies()).get(FILTERS_COOKIE)?.value ?? "");
  if (!filterText(filters) && filterText(saved)) {
    redirect(`/?${toQuery({ ...saved, q: filters.q })}${notice ? `&background=${background}` : ""}`);
  }
  const result = await loadJobs(toQuery(filters, page));

  return (
    <MyJobsProvider>
      <FilterSync />
      <HomeSidebar>
        <div className="flex flex-col xl:flex-row">
          <main className="mx-auto w-full max-w-5xl min-w-0 flex-1 px-4 py-8 md:px-8">
            {notice && (
              <p role="status" className="mb-4 font-semibold text-navy">
                {notice}
              </p>
            )}
            <FilterBadges filters={filters} />
            {result ? (
              <JobList result={result} filters={filters} />
            ) : (
              <p role="alert">The jobs could not be loaded. Please refresh the page.</p>
            )}
          </main>
          <SavedPanel />
        </div>
      </HomeSidebar>
    </MyJobsProvider>
  );
}