"use client";

import { useEffect, useState } from "react";
import { ApiError, api, errorText } from "@/lib/api";
import { ErrorText, Field } from "./FormCard";

const RESEND_SECONDS = 30;

export function CodeField({ value, onValue }: { value: string; onValue: (value: string) => void }) {
  return (
    <Field
      id="code"
      label="6-digit code"
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="000000"
      pattern="[0-9]{6}"
      title="6 numbers"
      required
      value={value}
      onValue={(text) => onValue(text.replace(/\D/g, "").slice(0, 6))}
      className="h-13 text-[22px] font-medium tracking-[10px]"
    />
  );
}

export function ResendCode({ path, email }: { path: string; email: string }) {
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [error, setError] = useState("");

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  async function resend() {
    setError("");
    try {
      await api(path, { method: "POST", body: { email } });
      setSeconds(RESEND_SECONDS);
    } catch (failure) {
      if (failure instanceof ApiError && failure.retryAfter) setSeconds(failure.retryAfter);
      setError(errorText(failure));
    }
  }

  return (
    <div className="mr-auto text-[15px]">
      {seconds > 0 ? (
        <p className="flex min-h-11 items-center">Resend code in {seconds} s</p>
      ) : (
        <button type="button" onClick={resend} className="min-h-11 font-semibold text-navy underline">
          Resend code
        </button>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}