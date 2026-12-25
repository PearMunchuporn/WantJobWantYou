"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CodeField, ResendCode } from "@/components/CodeField";
import FormCard, { Actions, ErrorText, SubmitButton, TextLink } from "@/components/FormCard";
import PasswordFields from "@/components/PasswordFields";
import { api, errorText } from "@/lib/api";
import { updateFlow, useFlow } from "@/lib/flow";
import { passwordError } from "@/lib/password";

export default function ResetPasswordPage() {
  const router = useRouter();
  const flow = useFlow();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    const problem = passwordError(password, confirm);
    if (problem) return setError(problem);
    setError("");
    setBusy(true);
    try {
      const body = { email: flow?.email, code, new_password: password };
      await api("/auth/reset-password", { method: "POST", body });
      updateFlow({ notice: "Your password was changed. Please log in." });
      router.push("/login/password");
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  if (!flow) return null;
  if (!flow.email) {
    return (
      <main className="mx-auto max-w-[700px] px-4 py-16">
        <TextLink href="/forgot-password">Enter your email first</TextLink>
      </main>
    );
  }
  return (
    <FormCard title="Set a new password" onSubmit={save}>
      <p>
        If <strong>{flow.email}</strong> has an account, we sent a 6-digit code to it.
      </p>
      <CodeField value={code} onValue={setCode} />
      <ResendCode path="/auth/forgot-password" email={flow.email} />
      <PasswordFields
        label="New password"
        confirmLabel="Confirm new password"
        password={password}
        confirm={confirm}
        onPassword={setPassword}
        onConfirm={setConfirm}
      />
      <ErrorText>{error}</ErrorText>
      <Actions>
        <SubmitButton busy={busy}>Save password</SubmitButton>
      </Actions>
    </FormCard>
  );
}