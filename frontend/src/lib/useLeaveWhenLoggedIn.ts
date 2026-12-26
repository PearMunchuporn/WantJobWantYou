"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { clearFlow, getFlow, updateFlow } from "./flow";

export function useLeaveWhenLoggedIn() {
  const { status, user, agreed } = useAuth();
  const router = useRouter();
  const addedInfo = useRef(false);
  const needsInfo = user?.profile?.first_name === "";

  useEffect(() => {
    if (status !== "user") return;
    if (needsInfo) {
      addedInfo.current = true;
      router.replace("/register/info");
      return;
    }
    if (!agreed) return;
    const { info, next } = getFlow();
    clearFlow();
    if (info || addedInfo.current) {
      updateFlow({ next });
      router.replace("/background");
      return;
    }
    router.replace(next ?? "/");
  }, [status, agreed, needsInfo, router]);

  return { status, needsInfo };
}