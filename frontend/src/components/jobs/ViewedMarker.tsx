"use client";

import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { authApi } from "@/lib/api";

export default function ViewedMarker({ jobId }: { jobId: number }) {
  const { status } = useAuth();
  useEffect(() => {
    if (status !== "user") return;
    authApi(`/jobs/${jobId}/viewed`, { method: "PUT" }).catch(() => null);
  }, [status, jobId]);
  return null;
}