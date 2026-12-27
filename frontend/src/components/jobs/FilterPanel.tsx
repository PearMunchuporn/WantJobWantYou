"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";
import {
  emptyFilters,
  hasMetro,
  hasSalary,
  homeLink,
  JOB_TYPES,
  SALARIES,
  toggle,
  toggleMetro,
  toQuery,
  WORK_TYPES,
  workLabel,
  type Filters,
  type JobPage,
} from "@/lib/jobs";
import { METRO, OTHER_PROVINCES } from "@/lib/provinces";
import { rememberFilters } from "@/lib/savedFilters";

const field = "h-11 w-full rounded border border-neutral-500 bg-white px-3";
const box = "mt-2 h-52 overflow-y-auto rounded-md border border-neutral-400 bg-white px-3 py-1";
const heading = "mb-1 font-semibold";

type CheckProps = {
  label: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
};

function Check({ label, checked, onChange, disabled }: CheckProps) {
  return (
    <label className={`-mx-2 flex min-h-10 items-center gap-2.5 rounded-md px-2 text-[15px] transition-colors ${disabled ? "text-neutral-500" : "cursor-pointer hover:bg-yellow-500/20"}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="h-5 w-5 shrink-0 accent-navy"
      />
      {label}
    </label>
  );
}

function matches(name: string, search: string) {
  return name.toLowerCase().includes(search.trim().toLowerCase());
}

type Props = {
  filters: Filters;
  open: boolean;
  onClose: () => void;
};

export default function FilterPanel({ filters, open, onClose }: Props) {
  const router = useRouter();
  const { status } = useAuth();
  const [draft, setDraft] = useState(filters);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState<number | null>(null);
  const query = toQuery(draft);

  const change = (changes: Partial<Filters>) => setDraft({ ...draft, ...changes });

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = setTimeout(() => {
      api<JobPage>(`/jobs?${query}${query ? "&" : ""}size=1`)
        .then((page) => active && setTotal(page.total))
        .catch(() => active && setTotal(null));
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, query]);

  const metro = METRO.filter((name) => matches(name, search));
  const others = OTHER_PROVINCES.filter((name) => matches(name, search));
  const showMetro = metro.length > 0 || matches("Bangkok metropolitan", search);

  const provinceRow = (name: string) => (
    <Check
      key={name}
      label={name}
      checked={draft.provinces.includes(name)}
      onChange={() => change({ provinces: toggle(draft.provinces, name) })}
    />
  );

  return (
    <section
      id="filter-panel"
      aria-label="Filter jobs"
      inert={!open}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      className={`grid bg-[#fff9c6] ${open ? "slide-down border-b border-neutral-400" : "grid-rows-[0fr]"}`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="px-4 pt-5 pb-4 md:px-14">
          <div className="grid items-start gap-x-7 gap-y-6 sm:grid-cols-2 xl:grid-cols-[0.75fr_0.85fr_1.7fr_1.5fr]">
            <fieldset>
              <legend className={heading}>Job type</legend>
              {JOB_TYPES.map((value) => (
                <Check
                  key={value}
                  label={value}
                  checked={draft.jobTypes.includes(value)}
                  onChange={() => change({ jobTypes: toggle(draft.jobTypes, value) })}
                />
              ))}
            </fieldset>
            <fieldset>
              <legend className={heading}>Work type</legend>
              {WORK_TYPES.map((value) => (
                <Check
                  key={value}
                  label={workLabel(value)}
                  checked={draft.workTypes.includes(value)}
                  onChange={() => change({ workTypes: toggle(draft.workTypes, value) })}
                />
              ))}
            </fieldset>
            <fieldset className="min-w-0">
              <legend className={heading}>Location</legend>
              <input
                aria-label="Search province"
                placeholder="Search province..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className={field}
              />
              <div className={box}>
                {showMetro && (
                  <div className="border-b border-neutral-300 font-semibold">
                    <Check
                      label="Bangkok metropolitan (all 6)"
                      checked={hasMetro(draft.provinces)}
                      onChange={() => change({ provinces: toggleMetro(draft.provinces) })}
                    />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-x-3">{metro.map(provinceRow)}</div>
                {others.length > 0 && <p className="pt-2 text-sm text-neutral-600">Other provinces</p>}
                <div className="grid grid-cols-2 gap-x-3">{others.map(provinceRow)}</div>
                {!showMetro && others.length === 0 && <p className="py-2 text-sm">No province found.</p>}
              </div>
              <Check
                label="Near train station (MRT, BTS, SRT)"
                checked={draft.nearStation}
                onChange={() => change({ nearStation: !draft.nearStation })}
              />
            </fieldset>
            <fieldset className="min-w-0">
              <legend className={heading}>Salary per month (THB)</legend>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm">
                  From
                  <select
                    value={draft.salaryMin}
                    onChange={(event) => {
                      const salaryMin = Number(event.target.value);
                      change({ salaryMin, salaryMax: draft.salaryMax > salaryMin ? draft.salaryMax : 0 });
                    }}
                    className={`${field} mt-1 text-base`}
                  >
                    <option value={0}>Any</option>
                    {SALARIES.map((value) => (
                      <option key={value} value={value}>
                        {value.toLocaleString("en")}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  To
                  <select
                    value={draft.salaryMax}
                    onChange={(event) => change({ salaryMax: Number(event.target.value) })}
                    className={`${field} mt-1 text-base`}
                  >
                    <option value={0}>No limit</option>
                    {SALARIES.filter((value) => value > draft.salaryMin).map((value) => (
                      <option key={value} value={value}>
                        {value.toLocaleString("en")}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <Check
                label="Include jobs with no salary shown"
                checked={draft.includeUndisclosed}
                disabled={!hasSalary(draft)}
                onChange={() => change({ includeUndisclosed: !draft.includeUndisclosed })}
              />
              <p className="text-sm text-neutral-600">
                {hasSalary(draft)
                  ? "They are listed after the jobs that match your salary."
                  : "Choose a salary first to use this."}
              </p>
            </fieldset>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
            <button type="button" onClick={() => setDraft(emptyFilters(filters.q))} className="min-h-11 px-1.5 underline hover:font-medium">
              Clear all
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                rememberFilters(draft, status === "user");
                router.push(homeLink(draft));
              }}
              className="min-h-11 rounded-lg bg-navy px-6 font-medium text-white hover:bg-blue-900"
            >
              {total === null ? "Show jobs" : `Show ${total} ${total === 1 ? "job" : "jobs"}`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}