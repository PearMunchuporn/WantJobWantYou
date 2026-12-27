"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { badgesOf, emptyFilters, homeLink, type Filters } from "@/lib/jobs";
import { rememberFilters } from "@/lib/savedFilters";

const COLORS = {
  job: "bg-[#80fbee]",
  work: "bg-[#bda2ff]",
  province: "bg-[#b4ef8c]",
  station: "bg-[#ffc477]",
  salary: "bg-[#ff9c9c]",
};

export default function FilterBadges({ filters }: { filters: Filters }) {
  const { status } = useAuth();
  const badges = badgesOf(filters);
  const remember = (next: Filters) => rememberFilters(next, status === "user");
  if (badges.length === 0) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      <span className="mr-1">{status === "user" ? "Preference Jobs" : "Your filters"}</span>
      {badges.map((badge) => (
        <span
          key={`${badge.group}-${badge.label}`}
          className={`flex min-h-9 items-center rounded-md pl-3 text-sm font-medium ${COLORS[badge.group]}`}
        >
          {badge.label}
          <Link
            href={homeLink(badge.without)}
            prefetch={false}
            onClick={() => remember(badge.without)}
            aria-label={`Remove ${badge.label}`}
            className="flex h-9 w-9 items-center justify-center text-lg hover:scale-120"
          >
            ×
          </Link>
        </span>
      ))}
      <Link
        href={homeLink(emptyFilters(filters.q))}
        prefetch={false}
        onClick={() => remember(emptyFilters())}
        className="flex min-h-9 items-center px-1.5 text-[15px] underline hover:font-medium"
      >
        Clear all
      </Link>
    </div>
  );
}