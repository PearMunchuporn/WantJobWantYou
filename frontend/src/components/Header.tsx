"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { clearUnsaved, hasUnsaved } from "@/lib/unsaved";
import { useAuth } from "./AuthProvider";

const button = "flex h-11 items-center rounded-lg bg-navy px-6 font-medium text-white";
const menuItem = "flex min-h-11 w-full items-center px-4 text-left hover:bg-neutral-100";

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

export default function Header() {
  const { status, user } = useAuth();
  const pathname = usePathname();

  const onRegister = pathname.startsWith("/register") || pathname === "/verify-email";
  const onLogin = pathname.startsWith("/login") || pathname.startsWith("/forgot-password");
  const profile = user?.profile;
  const name = profile?.first_name ? `${profile.first_name} ${profile.last_name}` : user?.email;

  return (
    <header className="flex flex-wrap items-center gap-x-5 gap-y-3 bg-brand px-4 py-3 md:px-14">
      <Link href="/" className="text-lg leading-tight font-bold">
        WantJob
        <br />
        WantYou
      </Link>
      <form
        onSubmit={(event) => event.preventDefault()}
        className="flex h-11 min-w-0 flex-[1_1_280px] items-center gap-3 rounded-md bg-white px-4"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#333333" strokeWidth="1.6">
          <circle cx="7.5" cy="7.5" r="5.5" />
          <path d="M12 12l4.5 4.5" />
        </svg>
        <input aria-label="Search job" placeholder="Search job..." className="min-w-0 flex-1 outline-none" />
      </form>
      <div className="flex items-center gap-3">
        <span className="text-[15px] font-bold">Filter Jobs</span>
        <button type="button" className="h-11 rounded bg-white px-4 text-sm">
          Job Type, Work Style
        </button>
      </div>
      <nav className="flex min-h-11 items-center gap-3">
        {status === "guest" && !onLogin && (
          <Link href="/login" className={button}>
            Login
          </Link>
        )}
        {status === "guest" && !onRegister && (
          <Link href="/register" className={button}>
            Register
          </Link>
        )}
        {status === "user" && user && <UserMenu name={name ?? user.email} />}
      </nav>
    </header>
  );
}