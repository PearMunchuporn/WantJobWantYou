"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ErrorText } from "@/components/FormCard";
import { authApi, errorText } from "@/lib/api";
import { statusLabel, type Application } from "@/lib/applications";
import { updateFlow } from "@/lib/flow";
import ApplicationCard from "./ApplicationCard";

const TABS = ["All", "Submitted", "Viewed"];

function inTab(application: Application, tab: string) {
  return tab === "All" || statusLabel(application.status) === tab;
}

export default function AppliedList() {
  const { status } = useAuth();
  const [applications, setApplications] = useState<Application[] | null>(null);
  const [tab, setTab] = useState("All");
  const [error, setError] = useState("");
  const loggedIn = status === "user";

  useEffect(() => {
    if (!loggedIn) return;
    let active = true;
    authApi<Application[]>("/applications")
      .then((list) => active && setApplications(list))
      .catch((failure) => active && setError(errorText(failure)));
    return () => {
      active = false;
    };
  }, [loggedIn]);

  if (status === "guest") {
    return (
      <Link href="/login" onClick={() => updateFlow({ next: "/applied" })} className="flex min-h-11 items-center underline">
        Please log in first
      </Link>
    );
  }

  const shown = applications?.filter((item) => inTab(item, tab)) ?? [];

   function change(changed: Application) {
    setApplications((current) => current?.map((item) => (item.id === changed.id ? changed : item)) ?? null);
    window.dispatchEvent(new Event("applications-changed"));
  }

  return (
    <>
      <h1 className="mb-3 text-xl font-medium">Applied Jobs</h1>
      <ErrorText>{error}</ErrorText>
      {!applications && !error && <p>Loading...</p>}
      {applications && (
        <>
          <div className="mb-5 flex flex-wrap gap-2">
            {TABS.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
               className={`min-h-11 rounded-md border px-3.5 text-[15px] transition-colors ${tab === name ? "border-navy bg-navy text-white" : "border-neutral-400 hover:bg-blue-100/50"}`}
              >
                {name} ({applications.filter((item) => inTab(item, name)).length})
              </button>
            ))}
          </div>
          {shown.length === 0 && <p>No applications here.</p>}
          <ul>
            {shown.map((item) => (
              <ApplicationCard key={item.id} application={item} onChange={change} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}