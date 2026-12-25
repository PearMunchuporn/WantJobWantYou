"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { authApi, errorText } from "@/lib/api";
import { updateFlow } from "@/lib/flow";
import type { Job } from "@/lib/jobs";

type MyJobs = {
  savedJobs: Job[] | null;
  viewed: number[];
  error: string;
  toggleSaved: (jobId: number) => Promise<void>;
};

const MyJobsContext = createContext<MyJobs | null>(null);

export function useMyJobs() {
  const value = useContext(MyJobsContext);
  if (!value) throw new Error("useMyJobs must be used inside MyJobsProvider");
  return value;
}

export default function MyJobsProvider({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const [savedJobs, setSavedJobs] = useState<Job[] | null>(null);
  const [viewed, setViewed] = useState<number[]>([]);
  const [error, setError] = useState("");
  const loggedIn = status === "user";

  const loadSaved = useCallback(async () => {
    setSavedJobs(await authApi<Job[]>("/jobs/saved"));
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    let active = true;
    Promise.all([authApi<Job[]>("/jobs/saved"), authApi<{ viewed: number[] }>("/jobs/mine")])
      .then(([saved, mine]) => {
        if (!active) return;
        setSavedJobs(saved);
        setViewed(mine.viewed);
      })
      .catch((failure) => active && setError(errorText(failure)));
    return () => {
      active = false;
    };
  }, [loggedIn]);

  async function toggleSaved(jobId: number) {
    if (status === "loading") return;
    if (!loggedIn) {
      updateFlow({ next: window.location.pathname + window.location.search });
      router.push("/login");
      return;
    }
    setError("");
    const isSaved = savedJobs?.some((job) => job.id === jobId);
    try {
      await authApi(`/jobs/${jobId}/saved`, { method: isSaved ? "DELETE" : "PUT" });
      await loadSaved();
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <MyJobsContext.Provider
      value={{ savedJobs: loggedIn ? savedJobs : null, viewed: loggedIn ? viewed : [], error, toggleSaved }}
    >
      {children}
    </MyJobsContext.Provider>
  );
}