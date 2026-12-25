"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import InfoForm from "@/components/InfoForm";
import { ApiError, api } from "@/lib/api";
import { updateFlow, useFlow } from "@/lib/flow";
import type { Info } from "@/lib/types";
import { useLeaveWhenLoggedIn } from "@/lib/useLeaveWhenLoggedIn";

export default function RegisterInfoPage() {
  const router = useRouter();
  const flow = useFlow();
  const { user, saveInfo } = useAuth();
  const { status, needsInfo } = useLeaveWhenLoggedIn();

  async function register(email: string, password: string, info: Info) {
    try {
      await api("/auth/register", { method: "POST", body: { email, password } });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        throw new ApiError(409, "This email is already registered. Please log in.");
      }
      const accountCreated = error instanceof ApiError && error.status === 503;
      if (!accountCreated) throw error;
    }
    updateFlow({ email, info });
    router.push("/verify-email");
  }

  if (!flow || status === "loading") return null;
  if (status === "guest") {
    return <InfoForm withPassword email={flow.email ?? ""} info={flow.info} onSave={register} />;
  }
  if (!user || !needsInfo) return null;
  return (
    <InfoForm
      withPassword={false}
      email={user.email}
      info={flow.info}
      onSave={(_email, _password, info) => saveInfo(info)}
    />
  );
}