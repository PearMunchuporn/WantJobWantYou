"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { CodeField, ResendCode } from "@/components/CodeField";
import FormCard, { Actions, ErrorText, SubmitButton, TextLink } from "@/components/FormCard";
import { api, errorText } from "@/lib/api";
import { useFlow } from "@/lib/flow";
import type { Tokens } from "@/lib/types";
import { useLeaveWhenLoggedIn } from "@/lib/useLeaveWhenLoggedIn";

export default function VerifyEmailPage() {
  const flow = useFlow();
  const { signIn } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useLeaveWhenLoggedIn();

  async function verify() {
    setError("");
    setBusy(true);
    try {
      const tokens = await api<Tokens>("/auth/verify-email", { method: "POST", body: { email: flow?.email, code } });
      await signIn(tokens, flow?.info);
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  if (!flow) return null;
  if (!flow.email) {
    return (
      <main className="mx-auto max-w-[700px] px-4 py-16">
        <TextLink href="/login">Please log in first</TextLink>
      </main>
    );
  }
  return (
    <FormCard title="Check your email" onSubmit={verify}>
      <p>
        We sent a 6-digit code to <strong>{flow.email}</strong>. It works for 10 minutes.
      </p>
      <CodeField value={code} onValue={setCode} />
      <ErrorText>{error}</ErrorText>
      <Actions>
        <ResendCode path="/auth/resend-code" email={flow.email} />
        <SubmitButton busy={busy}>Verify</SubmitButton>
      </Actions>
    </FormCard>
  );
}