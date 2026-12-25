"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import FormCard, { Actions, ErrorText, SubmitButton, TextLink } from "@/components/FormCard";
import TermsCheckbox from "@/components/TermsCheckbox";
import { errorText } from "@/lib/api";
import { useLeaveWhenLoggedIn } from "@/lib/useLeaveWhenLoggedIn";

export default function AgreeTermsPage() {
  const { status, agreed, agreeTerms } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useLeaveWhenLoggedIn();

  async function agree() {
    setError("");
    setBusy(true);
    try {
      await agreeTerms();
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  if (status === "loading" || agreed) return null;
  if (status === "guest") {
    return (
      <main className="mx-auto max-w-[700px] px-4 py-16">
        <TextLink href="/login">Please log in first</TextLink>
      </main>
    );
  }
  return (
    <FormCard title="Terms & Conditions" onSubmit={agree}>
      <p>Please read and agree before you continue. If you do not agree, you can log out.</p>
      <TermsCheckbox />
      <ErrorText>{error}</ErrorText>
      <Actions>
        <SubmitButton busy={busy}>Continue</SubmitButton>
      </Actions>
    </FormCard>
  );
}