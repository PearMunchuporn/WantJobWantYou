import { METRO, OTHER_PROVINCES } from "./provinces";

export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
export const WORK_TYPES = ["Onsite", "Hybrid", "Remote"];
export const SALARIES = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 120, 150].map((value) => value * 1000);

export type Job = {
  id: number;
  title: string;
  work_type: string;
  job_type: string;
  location: string;
  salary_min: number | null;
  salary_max: number | null;
  created_at: string;
  company: { id: number; name: string; logo_url: string | null };
};

export type JobPage = {
  total: number;
  undisclosed: number;
  page: number;
  size: number;
  items: Job[];
};

export type Filters = {
  q: string;
  jobTypes: string[];
  workTypes: string[];
  provinces: string[];
  nearStation: boolean;
  salaryMin: number;
  salaryMax: number;
  includeUndisclosed: boolean;
};

export type Badge = {
  group: "job" | "work" | "province" | "station" | "salary";
  label: string;
  without: Filters;
};

type Params = { getAll: (name: string) => string[] };

export function emptyFilters(q = ""): Filters {
  return {
    q,
    jobTypes: [],
    workTypes: [],
    provinces: [],
    nearStation: false,
    salaryMin: 0,
    salaryMax: 0,
    includeUndisclosed: true,
  };
}

function known(values: string[], allowed: string[]) {
  return allowed.filter((value) => values.includes(value));
}

function salary(value = "") {
  return SALARIES.includes(Number(value)) ? Number(value) : 0;
}

export function filtersFrom(params: Params): Filters {
  const first = (name: string) => params.getAll(name)[0] ?? "";
  const salaryMin = salary(first("salary_min"));
  const salaryMax = salary(first("salary_max"));
  return {
    q: first("q").trim().slice(0, 100),
    jobTypes: known(params.getAll("job_type"), JOB_TYPES),
    workTypes: known(params.getAll("work_type"), WORK_TYPES),
    provinces: known(params.getAll("province"), [...METRO, ...OTHER_PROVINCES]),
    nearStation: first("near_station") === "true",
    salaryMin,
    salaryMax: salaryMax > salaryMin ? salaryMax : 0,
    includeUndisclosed: first("include_undisclosed") !== "false",
  };
}

export function hasSalary(filters: Filters) {
  return filters.salaryMin > 0 || filters.salaryMax > 0;
}

export function toQuery(filters: Filters, page = 1) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  filters.jobTypes.forEach((value) => query.append("job_type", value));
  filters.workTypes.forEach((value) => query.append("work_type", value));
  filters.provinces.forEach((value) => query.append("province", value));
  if (filters.nearStation) query.set("near_station", "true");
  if (filters.salaryMin) query.set("salary_min", String(filters.salaryMin));
  if (filters.salaryMax) query.set("salary_max", String(filters.salaryMax));
  if (hasSalary(filters) && !filters.includeUndisclosed) query.set("include_undisclosed", "false");
  if (page > 1) query.set("page", String(page));
  return query.toString();
}

export function homeLink(filters: Filters, page = 1) {
  const query = toQuery(filters, page);
  return query ? `/?${query}` : "/";
}

export function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function hasMetro(provinces: string[]) {
  return METRO.every((province) => provinces.includes(province));
}

export function toggleMetro(provinces: string[]) {
  const others = provinces.filter((province) => !METRO.includes(province));
  return hasMetro(provinces) ? others : [...METRO, ...others];
}

export function workLabel(value: string) {
  return value === "Remote" ? "Remote (WFH)" : value;
}

function salaryLabel({ salaryMin, salaryMax, includeUndisclosed }: Filters) {
  const short = (value: number) => `${value / 1000}K`;
  let label = `Up to ${short(salaryMax)}`;
  if (salaryMin) label = salaryMax ? `${short(salaryMin)} - ${short(salaryMax)}` : `${short(salaryMin)} and up`;
  return includeUndisclosed ? label : `${label}, salary shown only`;
}

export function badgesOf(filters: Filters): Badge[] {
  const metro = hasMetro(filters.provinces);
  const provinces = metro ? filters.provinces.filter((value) => !METRO.includes(value)) : filters.provinces;
  const badges: Badge[] = [
    ...filters.jobTypes.map((value) => ({
      group: "job" as const,
      label: value,
      without: { ...filters, jobTypes: toggle(filters.jobTypes, value) },
    })),
    ...filters.workTypes.map((value) => ({
      group: "work" as const,
      label: workLabel(value),
      without: { ...filters, workTypes: toggle(filters.workTypes, value) },
    })),
  ];
  if (metro) {
    badges.push({ group: "province", label: "Bangkok metropolitan", without: { ...filters, provinces } });
  }
  provinces.forEach((value) =>
    badges.push({
      group: "province",
      label: value,
      without: { ...filters, provinces: toggle(filters.provinces, value) },
    }),
  );
  if (filters.nearStation) {
    badges.push({ group: "station", label: "Near train station", without: { ...filters, nearStation: false } });
  }
  if (hasSalary(filters)) {
    badges.push({
      group: "salary",
      label: salaryLabel(filters),
      without: { ...filters, salaryMin: 0, salaryMax: 0, includeUndisclosed: true },
    });
  }
  return badges;
}

export function postedText(createdAt: string) {
  const days = Math.floor((Date.now() - Date.parse(`${createdAt}Z`)) / 86_400_000);
  if (days < 1) return "Today";
  return days === 1 ? "1 day ago" : `${days} days ago`;
}