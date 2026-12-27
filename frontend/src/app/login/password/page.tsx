"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import FormCard, { Actions, ErrorText, Field, SubmitButton, TextLink } from "@/components/FormCard";
import { ApiError, api, errorText } from "@/lib/api";
import { updateFlow, useFlow } from "@/lib/flow";
import type { Tokens } from "@/lib/types";
import { useLeaveWhenLoggedIn } from "@/lib/useLeaveWhenLoggedIn";

export default function LoginPasswordPage() {
  const router = useRouter();
  const flow = useFlow();
  const { signIn } = useAuth();
  const [typed, setTyped] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const email = typed ?? flow?.email ?? "";
  useLeaveWhenLoggedIn();

  async function login() {
    setError("");
    setBusy(true);
    updateFlow({ email, notice: undefined });
    try {
      const body = { email, password, remember_me: remember };
      await signIn(await api<Tokens>("/auth/login", { method: "POST", body }));
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 403) {
        await api("/auth/resend-code", { method: "POST", body: { email } }).catch(() => null);
        router.push("/verify-email");
        return;
      }
      setError(errorText(failure));
      setBusy(false);
    }
  }

  return (
    <FormCard title="Login" onSubmit={login}>
      {flow?.notice && <p className="font-medium">{flow.notice}</p>}
      <Field id="email" label="Email" type="email" autoComplete="email" required value={email} onValue={setTyped} />
      <Field id="password" label="Password" type="password" autoComplete="current-password" required value={password} onValue={setPassword} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-[15px]">
        <label className="flex min-h-11 items-center gap-2.5">
          <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="size-5 accent-navy" />
          Remember Me?
        </label>
        <Link href="/forgot-password" onClick={() => updateFlow({ email })} className="flex min-h-11 items-center underline font-medium hover:font-semibold">
          Forgot Password?
        </Link>
      </div>
      <ErrorText>{error}</ErrorText>
      <Actions>
        <TextLink href="/register">Register</TextLink>
        <SubmitButton busy={busy}>Login</SubmitButton>
      </Actions>
    </FormCard>
  );
}