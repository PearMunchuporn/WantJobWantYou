"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useMyJobs } from "@/components/jobs/MyJobsProvider";
import { authApi } from "@/lib/api";
import type { Application } from "@/lib/applications";
import { SECTIONS } from "@/lib/background";

const ICONS = {
  jobs: "M2 6h16v11H2zM7 6V3h6v3",
  applied: "M10 2a8 8 0 1 0 .01 0M6 10l3 3 5-6",
  saved: "M5 2h10v16l-5-4-5 4z",
};

const row = "flex min-h-12 shrink-0 items-center gap-3 border-neutral-300 px-4 text-[15px] whitespace-nowrap md:border-b md:px-5";

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" className="shrink-0">
      <path d={path} />
    </svg>
  );
}

export function SectionLinks({ base }: { base: "/profile" | "/background" }) {
  const pathname = usePathname();
  return SECTIONS.map((section, index) => {
    const href = `${base}/${section.key}`;
    const current = pathname === href;
    return (
      <Link
        key={section.key}
        href={href}
        aria-current={current ? "page" : undefined}
        className={`${row} ${current ? "bg-[#fff9c6] font-semibold" : ""}`}
      >
        {index + 1}. {section.title}
      </Link>
    );
  });
}

const layout = "md:grid md:min-h-[760px] md:grid-cols-[210px_minmax(0,1fr)]";
const sidebar = "flex overflow-x-auto border-neutral-800 max-md:border-b md:block md:border-r";

export function ProfileSidebar({ children }: { children: React.ReactNode }) {
  return (
    <div className={layout}>
      <nav aria-label="Profile sections" className={sidebar}>
        <SectionLinks base="/profile" />
      </nav>
      {children}
    </div>
  );
}

function count(total?: number) {
  return total === undefined ? "" : ` (${total})`;
}

export function HomeSidebar({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const { savedJobs } = useMyJobs();
  const pathname = usePathname();
  const [applied, setApplied] = useState<number>();
  const loggedIn = status === "user";

  useEffect(() => {
    if (!loggedIn) return;
    let active = true;
    const load = () => {
      authApi<Application[]>("/applications")
        .then((list) => active && setApplied(list.filter((item) => item.status !== "withdrawn").length))
        .catch(() => active && setApplied(undefined));
    };
    load();
    window.addEventListener("applications-changed", load);
    return () => {
      active = false;
      window.removeEventListener("applications-changed", load);
    };
  }, [loggedIn]);

  if (!loggedIn) return children;
  const link = (href: string) => ({
    href,
    "aria-current": pathname === href ? ("page" as const) : undefined,
    className: `${row} ${pathname === href ? "bg-[#fff9c6] font-semibold" : "hover:bg-yellow-500/10"}`,
  });
  return (
    <div className={layout}>
      <nav aria-label="Menu" className={sidebar}>
        <Link {...link("/")}>
          <Icon path={ICONS.jobs} />
          Jobs Post
        </Link>
        <Link {...link("/applied")}>
          <Icon path={ICONS.applied} />
          {`Applied Jobs${count(applied)}`}
        </Link>
        <Link {...link("/saved")}>
          <Icon path={ICONS.saved} />
          {`Saved Jobs${count(savedJobs?.length)}`}
        </Link>
      </nav>
      {children}
    </div>
  );
}
