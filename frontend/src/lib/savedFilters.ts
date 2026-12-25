import { authApi } from "./api";
import { filtersFrom, toQuery, type Filters } from "./jobs";

export const FILTERS_COOKIE = "job_filters";
const ONE_YEAR = 60 * 60 * 24 * 365;

type Preferences = {
  job_type: string[];
  work_type: string[];
  province: string[];
  near_station: boolean;
  salary_min: number | null;
  salary_max: number | null;
  include_undisclosed: boolean;
};

let unsent = false;
let sending = Promise.resolve();

export function filtersFromText(text: string) {
  return { ...filtersFrom(new URLSearchParams(text)), q: "" };
}

export function filterText(filters: Filters) {
  return toQuery({ ...filters, q: "" });
}

export function readSavedFilters() {
  const cookie = document.cookie.split("; ").find((item) => item.startsWith(`${FILTERS_COOKIE}=`));
  return filtersFromText(cookie ? decodeURIComponent(cookie.slice(FILTERS_COOKIE.length + 1)) : "");
}

export function writeSavedFilters(filters: Filters) {
  const text = filterText(filters);
  const age = text ? ONE_YEAR : 0;
  document.cookie = `${FILTERS_COOKIE}=${encodeURIComponent(text)}; path=/; max-age=${age}; samesite=lax`;
}

export function forgetSavedFilters() {
  unsent = false;
  document.cookie = `${FILTERS_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function hasUnsentFilters() {
  return unsent;
}

export function sendFilters() {
  unsent = true;
  sending = sending.then(async () => {
    const filters = readSavedFilters();
    const body: Preferences = {
      job_type: filters.jobTypes,
      work_type: filters.workTypes,
      province: filters.provinces,
      near_station: filters.nearStation,
      salary_min: filters.salaryMin || null,
      salary_max: filters.salaryMax || null,
      include_undisclosed: filters.includeUndisclosed,
    };
    try {
      await authApi("/jobs/preferences", { method: "PUT", body });
      unsent = filterText(filters) !== filterText(readSavedFilters());
    } catch {
      unsent = true;
    }
  });
}

export function rememberFilters(filters: Filters, loggedIn: boolean) {
  writeSavedFilters(filters);
  unsent = true;
  if (loggedIn) sendFilters();
}

export async function loadAccountFilters(): Promise<Filters | null> {
  const saved = await authApi<Preferences | null>("/jobs/preferences");
  if (!saved) return null;
  return filtersFromText(
    toQuery({
      q: "",
      jobTypes: saved.job_type,
      workTypes: saved.work_type,
      provinces: saved.province,
      nearStation: saved.near_station,
      salaryMin: saved.salary_min ?? 0,
      salaryMax: saved.salary_max ?? 0,
      includeUndisclosed: saved.include_undisclosed,
    }),
  );
}