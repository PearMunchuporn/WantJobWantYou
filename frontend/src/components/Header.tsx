"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { badgesOf, filtersFrom } from "@/lib/jobs";
import { forgetSavedFilters } from "@/lib/savedFilters";
import { clearUnsaved, hasUnsaved } from "@/lib/unsaved";
import { useAuth } from "./AuthProvider";
import FilterPanel from "./jobs/FilterPanel";
import SearchBox from "./jobs/SearchBox";
import Avatar from "./Avatar";


const button = "flex h-11 items-center rounded-lg bg-navy px-6 font-medium text-white hover:bg-blue-900";
const menuItem = "flex min-h-11 w-full items-center px-4 text-left hover:bg-yellow-500/20";

function UserMenu({ name }: { name: string }) {
  const { logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleLogout() {
    if (hasUnsaved() && !window.confirm("Your changes will not be saved. Log out?")) return;
    clearUnsaved();
    setFailed(false);
    try {
      await logout();
      forgetSavedFilters();
      router.push("/");
    } catch {
      setFailed(true);
    }
  }

  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setFailed(false);
          setOpen(!open);
        }}
        className="flex min-h-11 items-center gap-2 text-[17px]"
      >
        <Avatar/>
        <span className="max-w-52 truncate">{name}</span>
        <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.8" className={open ? "rotate-180" : ""}>
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div
          tabIndex={-1}
          className="absolute top-12 left-0 z-20 w-48 overflow-hidden rounded-lg border border-navy bg-white py-1 outline-none md:right-0 md:left-auto"
        >
          <Link href="/profile/personal" onClick={() => setOpen(false)} className={menuItem}>
            Edit profile
          </Link>
          <button type="button" onClick={handleLogout} className={menuItem}>
            {failed ? "Logout failed, try again" : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
}

function HeaderContent() {
  const { status, user } = useAuth();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  const onRegister = pathname.startsWith("/register") || pathname === "/verify-email";
  const onLogin = pathname.startsWith("/login") || pathname.startsWith("/forgot-password");
  const profile = user?.profile;
  const name = profile?.first_name ? `${profile.first_name} ${profile.last_name}` : user?.email;
  const filters = filtersFrom(params);
  const count = badgesOf(filters).length;

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-5 gap-y-3 bg-brand px-4 py-3 md:px-14">
        <Link href="/" className="text-lg leading-tight font-bold">
          WantJob
          <br />
          WantYou
        </Link>
        <SearchBox key={filters.q} filters={filters} />
        <div className="flex items-center gap-3">
          <span className="text-[15px] font-bold">Filter Jobs</span>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="filter-panel"
            onClick={() => setOpen(!open)}
            className="flex h-11 items-center gap-2.5 rounded bg-white px-4 text-sm"
          >
            {count ? `${count} selected` : "Job Type, Work Style"}
            <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.8" className={open ? "rotate-180" : ""}>
              <path d="M1 1.5l5 5 5-5" />
            </svg>
          </button>
        </div>
        <nav className="flex min-h-11 items-center gap-3">
          {status === "guest" && !onLogin && (
            <Link href="/login" className={button}>
              Login
            </Link>
          )}
          {status === "guest" && !onRegister && (
            <Link href="/register" className={button} >
              Register
            </Link>
          )}
          {status === "user" && user && <UserMenu name={name ?? user.email} />}
        </nav>
      </header>
      <FilterPanel key={`${params}|${open}`} filters={filters} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default function Header() {
  return (
    <Suspense fallback={<div className="h-[70px] bg-brand" />}>
      <HeaderContent />
    </Suspense>
  );
}