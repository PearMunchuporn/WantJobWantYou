"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ErrorText } from "@/components/FormCard";
import { authApi, errorText } from "@/lib/api";
import type { Background } from "@/lib/background";
import { updateFlow } from "@/lib/flow";
import type { Profile, User } from "@/lib/types";
import ConfirmProvider from "./ConfirmProvider";

type Value = {
  user: User & { profile: Profile };
  background: Background;
  reload: () => Promise<void>;
};

const BackgroundContext = createContext<Value | null>(null);

export function useBackground() {
  const value = useContext(BackgroundContext);
  if (!value) throw new Error("useBackground must be used inside BackgroundProvider");
  return value;
}

export default function BackgroundProvider({ children }: { children: React.ReactNode }) {
  const { status, user, agreed } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [background, setBackground] = useState<Background | null>(null);
  const [error, setError] = useState("");
  const profile = user?.profile;
  const needsInfo = profile?.first_name === "";
  const ready = status === "user" && agreed && !needsInfo;

  const reload = useCallback(async () => {
    setBackground(await authApi<Background>("/profile/background"));
  }, []);

  useEffect(() => {
    if (needsInfo) router.replace("/register/info");
  }, [needsInfo, router]);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    authApi<Background>("/profile/background")
      .then((loaded) => active && setBackground(loaded))
      .catch((failure) => active && setError(errorText(failure)));
    return () => {
      active = false;
    };
  }, [ready]);

  if (status === "guest") {
    return (
      <main className="mx-auto max-w-[700px] px-4 py-16">
        <Link href="/login" onClick={() => updateFlow({ next: pathname })} className="flex min-h-11 items-center underline">
          Please log in first
        </Link>
      </main>
    );
  }
  if (error || (ready && !profile)) {
    return (
      <main className="mx-auto max-w-[700px] px-4 py-16">
        <ErrorText>{error || "Your profile could not be loaded. Please refresh the page."}</ErrorText>
      </main>
    );
  }
  if (!ready || !user || !profile || !background) return <p className="px-4 py-16 text-center">Loading...</p>;
  return (
    <BackgroundContext.Provider value={{ user: { ...user, profile }, background, reload }}>
      <ConfirmProvider>{children}</ConfirmProvider>
    </BackgroundContext.Provider>
  );
}