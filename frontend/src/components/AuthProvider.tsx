"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { ApiError, api, authApi, csrfToken, refresh, setTokens } from "@/lib/api";
import { getFlow } from "@/lib/flow";
import type { Info, Profile, Tokens, User } from "@/lib/types";

type Auth = {
  status: "loading" | "guest" | "user";
  user: User | null;
  agreed: boolean;
  signIn: (tokens: Tokens, info?: Info) => Promise<void>;
  saveInfo: (info: Info) => Promise<void>;
  agreeTerms: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider");
  return auth;
}

function sendAgreement() {
  const version = getFlow().termsVersion ?? "";
  return authApi("/auth/terms", { method: "POST", body: { version } });
}

async function loadUser() {
  const [account, terms, profile] = await Promise.all([
    authApi<Omit<User, "profile">>("/auth/me"),
    authApi<{ agreed: boolean }>("/auth/terms"),
    authApi<Profile>("/profile/me").catch(() => null),
  ]);
  return { user: { ...account, profile }, agreed: terms.agreed };
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Auth["status"]>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [agreed, setAgreed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const agreePage = user?.profile?.first_name === "" ? "/register/info" : "/agree-terms";
  const mustAgree = status === "user" && !agreed && pathname !== agreePage && pathname !== "/terms";

  useEffect(() => {
    if (mustAgree) router.replace(agreePage);
  }, [mustAgree, agreePage, router]);

  useEffect(() => {
    let active = true;
    async function restore() {
      if (!csrfToken()) throw new ApiError(401, "Please log in");
      await refresh();
      return loadUser();
    }
    restore()
      .then((loaded) => {
        if (!active) return;
        setUser(loaded.user);
        setAgreed(loaded.agreed);
        setStatus("user");
      })
      .catch(() => {
        if (active) setStatus("guest");
      });
    return () => {
      active = false;
    };
  }, []);

  async function signIn(tokens: Tokens, info?: Info) {
    setTokens(tokens);
    if (info) {
      await sendAgreement().catch(() => null);
      await authApi("/profile/info", { method: "PUT", body: info }).catch(() => null);
    }
    const loaded = await loadUser();
    setUser(loaded.user);
    setAgreed(loaded.agreed);
    setStatus("user");
  }

  async function saveInfo(info: Info) {
    const profile = await authApi<Profile>("/profile/info", { method: "PUT", body: info });
    setUser((current) => (current ? { ...current, profile } : current));
  }

  async function agreeTerms() {
    await sendAgreement();
    setAgreed(true);
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST", headers: { "X-CSRF-Token": csrfToken() } });
    } catch (error) {
      const loggedOut = error instanceof ApiError && (error.status === 401 || error.status === 403);
      if (!loggedOut) throw error;
    }
    setTokens(null);
    setUser(null);
    setAgreed(false);
    setStatus("guest");
  }

  return (
    <AuthContext.Provider value={{ status, user, agreed, signIn, saveInfo, agreeTerms, logout }}>
      {children}
    </AuthContext.Provider>
  );
}