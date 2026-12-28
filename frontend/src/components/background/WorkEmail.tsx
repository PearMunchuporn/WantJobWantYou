"use client";

import { useEffect, useRef, useState } from "react";
import { CodeField } from "@/components/CodeField";
import { ErrorText } from "@/components/FormCard";
import { ApiError, authApi, errorText } from "@/lib/api";
import type { Work } from "@/lib/background";
import { emailDomain } from "@/lib/workEmail";
import { useBackground } from "./BackgroundProvider";
import { LinkButton, formClass } from "./Fields";

const RESEND_SECONDS = 30;

export function WorkEmailBadge({ item }: { item: Work }) {
  if (!item.work_email) return null;
  return (
    <>
      <p className="text-sm break-all text-neutral-600">Work email: {item.work_email}</p>
      {item.work_email_verified ? (
        <p className="mt-1.5 inline-block rounded-full bg-navy px-3 py-0.5 text-sm font-medium break-all text-white">
          ✓ Work email verified: @{emailDomain(item.work_email)}
        </p>
      ) : (
        <p className="mt-1.5 inline-block rounded-full border border-neutral-500 px-3 py-0.5 text-sm font-medium">
          Work email not verified
        </p>
      )}
    </>
  );
}

export function WorkEmailForm({ item, onClose }: { item: Work; onClose: () => void }) {
  const { reload } = useBackground();
  const started = useRef(false);
  const proof = useRef("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (failure) {
      if (failure instanceof ApiError && failure.retryAfter) setSeconds(failure.retryAfter);
      setError(errorText(failure));
    }
    setBusy(false);
  }

  async function sendCode() {
    await authApi("/auth/work-email", { method: "POST", body: { email: item.work_email } });
    proof.current = "";
    setCode("");
    setSent(true);
    setSeconds(RESEND_SECONDS);
  }

  async function verify() {
    if (!proof.current) {
      const result = await authApi<{ proof: string }>("/auth/work-email/verify", {
        method: "POST",
        body: { email: item.work_email, code },
      });
      proof.current = result.proof;
    }
    await authApi(`/profile/work/${item.id}/verify-email`, { method: "POST", body: { proof: proof.current } });
    await reload();
    onClose();
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    run(sendCode);
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (event.currentTarget.reportValidity()) run(verify);
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Verify work email" className={`${formClass} basis-full`}>
      <p className="break-words">
        {sent ? "We sent a code to " : "Verify your work email "}
        <strong>{item.work_email}</strong>.{sent && " It works for 10 minutes."}
      </p>
      <CodeField value={code} onValue={setCode} />
      {seconds > 0 ? (
        <p className="flex min-h-11 items-center text-[15px]">Resend code in {seconds} s</p>
      ) : (
        <div>
          <LinkButton disabled={busy} onClick={() => run(sendCode)}>
            {sent ? "Resend code" : "Send code"}
          </LinkButton>
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3">
        <LinkButton onClick={onClose}>Later</LinkButton>
        <button disabled={busy} className="min-h-11 rounded-lg bg-navy px-6 font-medium text-white disabled:opacity-60">
          {busy ? "Please wait..." : "Verify"}
        </button>
      </div>
    </form>
  );
}