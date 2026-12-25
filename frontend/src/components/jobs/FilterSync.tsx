"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { filtersFrom, homeLink } from "@/lib/jobs";
import {
  filterText,
  hasUnsentFilters,
  loadAccountFilters,
  readSavedFilters,
  sendFilters,
  writeSavedFilters,
} from "@/lib/savedFilters";

export default function FilterSync() {
  const { status, agreed } = useAuth();
  const router = useRouter();
  const ready = status === "user" && agreed;

  useEffect(() => {
    if (!ready) return;
    let active = true;
    const before = filterText(readSavedFilters());

    async function sync() {
      if (hasUnsentFilters()) {
        sendFilters();
        return;
      }
      const account = await loadAccountFilters();
      if (!active || filterText(readSavedFilters()) !== before) return;
      if (!account) {
        if (before) sendFilters();
        return;
      }
      const after = filterText(account);
      if (after === before) return;
      writeSavedFilters(account);
      const current = filtersFrom(new URLSearchParams(window.location.search));
      const shown = filterText(current);
      if (shown === before) router.replace(homeLink({ ...account, q: current.q }));
    }

    sync().catch(() => null);
    return () => {
      active = false;
    };
  }, [ready, router]);

  return null;
}