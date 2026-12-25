"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import FormCard, { Actions, ErrorText, Field, SubmitButton, TextLink } from "@/components/FormCard";
import { api, errorText } from "@/lib/api";
import { updateFlow, useFlow } from "@/lib/flow";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const flow = useFlow();
  const [typed, setTyped] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const email = typed ?? flow?.email ?? "";

  async function send() {
    setError("");
    setBusy(true);
    try {
      await api("/auth/forgot-password", { method: "POST", body: { email } });
      updateFlow({ email });
      router.push("/forgot-password/reset");
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  return (
    <FormCard title="Forgot password" onSubmit={send}>
      <p>Enter your email. We will send you a 6-digit code.</p>
      <Field id="email" label="Email" type="email" autoComplete="email" required value={email} onValue={setTyped} />
      <ErrorText>{error}</ErrorText>
      <Actions>
        <TextLink href="/login">Back to login</TextLink>
        <SubmitButton busy={busy}>Send code</SubmitButton>
      </Actions>
    </FormCard>
  );
}