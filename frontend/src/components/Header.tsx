"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./AuthProvider";

const button = "flex h-11 items-center rounded-lg bg-navy px-6 font-medium text-white";

export default function Header() {
  const { status, user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  const onRegister = pathname.startsWith("/register") || pathname === "/verify-email";
  const onLogin = pathname.startsWith("/login") || pathname.startsWith("/forgot-password");
  const profile = user?.profile;
  const name = profile?.first_name ? `${profile.first_name} ${profile.last_name}` : user?.email;

  async function handleLogout() {
    setFailed(false);
    try {
      await logout();
      router.push("/");
    } catch {
      setFailed(true);
    }
  }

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
        {status === "user" && (
          <>
            <span className="max-w-52 truncate text-[17px]">{name}</span>
            <button type="button" onClick={handleLogout} className="h-11 px-2">
              {failed ? "Logout failed, try again" : "Logout"}
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
