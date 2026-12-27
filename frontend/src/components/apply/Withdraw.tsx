"use client";

import { useState } from "react";
import { ErrorText } from "@/components/FormCard";
import { ApiError, authApi, errorText } from "@/lib/api";
import type { Application } from "@/lib/applications";

type Props = {
  application: Application;
  onChange: (application: Application) => void;
};

const link = "min-h-11 underline disabled:opacity-60 hover:font-medium";

export default function Withdraw({ application, onChange }: Props) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = `/applications/${application.id}`;

  async function withdraw() {
    setBusy(true);
    setError("");
    try {
      onChange(await authApi<Application>(`${path}/withdraw`, { method: "POST" }));
    } catch (failure) {
      setError(errorText(failure));
      if (failure instanceof ApiError && failure.status === 409) {
        await authApi<Application>(path).then(onChange).catch(() => null);
      }
    }
    setAsking(false);
    setBusy(false);
  }

  if (!application.can_withdraw) return <ErrorText>{error}</ErrorText>;
  if (!asking) {
    return (
      <div>
        <button type="button" onClick={() => setAsking(true)} className={link}>
          Withdraw
        </button>
        <ErrorText>{error}</ErrorText>
      </div>
    );
  }
  return (
    <div className="w-full rounded-lg bg-[#fff9c6] px-4 py-3">
      <p>Withdraw this application? The company will not be notified in case application has not been viewed.</p>
      <div className="flex flex-wrap gap-x-5">
        <button type="button" disabled={busy} onClick={withdraw} className={link}>
          {busy ? "Please wait..." : "Yes, withdraw"}
        </button>
        <button type="button" disabled={busy} onClick={() => setAsking(false)} className={link}>
          Keep it
        </button>
      </div>
    </div>
  );
}