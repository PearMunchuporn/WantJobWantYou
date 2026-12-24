"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { clearFlow, getFlow } from "./flow";

export function useLeaveWhenLoggedIn() {
  const { status, user, agreed } = useAuth();
  const router = useRouter();
  const needsInfo = user?.profile?.first_name === "";

  useEffect(() => {
    if (status !== "user" || !agreed) return;
    if (needsInfo) {
      router.replace("/register/info");
      return;
    }
    const next = getFlow().next ?? "/";
    clearFlow();
    router.replace(next);
  }, [status, agreed, needsInfo, router]);

  return { status, needsInfo };
}
