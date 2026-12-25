"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { CodeField } from "@/components/CodeField";
import CountrySelect from "@/components/CountrySelect";
import { Field, TwoColumns, inputClass } from "@/components/FormCard";
import { ApiError, authApi, errorText, refresh } from "@/lib/api";
import { toInternational, toLocal } from "@/lib/countries";
import type { Info, Profile } from "@/lib/types";
import { useUnsaved } from "@/lib/unsaved";
import { useBackground } from "./BackgroundProvider";
import { Card, FormEnd, LinkButton, OutlineButton, formClass } from "./Fields";

const RESEND_SECONDS = 30;

function toInfo(profile: Profile): Info {
  const { first_name, middle_name, last_name, country, phone, phone_country } = profile;
  return { first_name, middle_name, last_name, country, phone, phone_country };
}

export function NameForm() {
  const { profile } = useBackground().user;
  const { saveInfo } = useAuth();
  const markUnsaved = useUnsaved("name");
  const [form, setForm] = useState(() => toInfo(profile));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  function change(changes: Partial<Info>) {
    markUnsaved(true);
    setError("");
    setSaved(false);
    setForm((current) => ({ ...current, ...changes }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const names = {
      first_name: form.first_name.trim(),
      middle_name: form.middle_name.trim(),
      last_name: form.last_name.trim(),
    };
    if (!names.first_name || !names.last_name) return setError("Please enter your first name and last name.");
    setBusy(true);
    try {
      await saveInfo({ ...toInfo(profile), ...names, country: form.country });
      markUnsaved(false);
      setSaved(true);
    } catch (failure) {
      setError(errorText(failure));
    }
    setBusy(false);
  }

  return (
    <Card title="Name and country">
      <form onSubmit={save} noValidate className={formClass}>
        <TwoColumns>
          <Field id="first_name" label="First name" maxLength={40} value={form.first_name} onValue={(first_name) => change({ first_name })} />
          <Field
            id="middle_name"
            label="Middle name (optional)"
            maxLength={40}
            value={form.middle_name}
            onValue={(middle_name) => change({ middle_name })}
          />
        </TwoColumns>
        <TwoColumns>
          <Field id="last_name" label="Last name" maxLength={40} value={form.last_name} onValue={(last_name) => change({ last_name })} />
          <div className="min-w-0">
            <span className="mb-1.5 block text-[15px]">Country</span>
            <CountrySelect label="Country" show="name" value={form.country} onSelect={(country) => change({ country })} />
          </div>
        </TwoColumns>
        <FormEnd error={error} busy={busy} saved={saved} />
      </form>
    </Card>
  );
}

export function EmailForm() {
  const { user } = useBackground();
  const { signIn } = useAuth();
  const markUnsaved = useUnsaved("email");
  const [step, setStep] = useState<"show" | "email" | "code">("show");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  function start(next: "show" | "email") {
    markUnsaved(false);
    setStep(next);
    setEmail("");
    setCode("");
    setError("");
    setSaved(false);
  }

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
    await authApi("/auth/change-email", { method: "POST", body: { email: email.trim() } });
    setCode("");
    setSeconds(RESEND_SECONDS);
    setStep("code");
  }

  async function verify() {
    await authApi("/auth/change-email/verify", { method: "POST", body: { code } });
    start("show");
    setSaved(true);
    await signIn(await refresh());
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (event.currentTarget.reportValidity()) run(step === "email" ? sendCode : verify);
  }

  return (
    <Card title="Email" action={step === "show" && <OutlineButton aria-label="Change email" onClick={() => start("email")}>Change</OutlineButton>}>
      <p className="break-all">
        {user.email} <span className="font-semibold text-navy">Verified</span>
      </p>
      {saved && (
        <p role="status" className="font-semibold text-navy">
          Your new email is saved.
        </p>
      )}
      {step !== "show" && (
        <form onSubmit={submit} noValidate className={formClass}>
          {step === "email" ? (
            <Field
              id="new_email"
              label="New email"
              type="email"
              required
              value={email}
              onValue={(value) => {
                markUnsaved(true);
                setError("");
                setEmail(value);
              }}
            >
              <p className="mt-1 text-sm text-neutral-600">
                We send a 6-digit code to the new email. Your old email stays until the code is correct.
              </p>
            </Field>
          ) : (
            <>
              <p className="break-words">
                We sent a code to <strong>{email.trim()}</strong>. It works for 10 minutes.
              </p>
              <CodeField value={code} onValue={setCode} />
              {seconds > 0 ? (
                <p className="flex min-h-11 items-center text-[15px]">Resend code in {seconds} s</p>
              ) : (
                <div>
                  <LinkButton disabled={busy} onClick={() => run(sendCode)}>
                    Resend code
                  </LinkButton>
                </div>
              )}
            </>
          )}
          <FormEnd error={error} busy={busy} label={step === "email" ? "Send code" : "Verify"} onCancel={() => start("show")} />
        </form>
      )}
    </Card>
  );
}

export function PhoneForm() {
  const { profile } = useBackground().user;
  const { saveInfo } = useAuth();
  const markUnsaved = useUnsaved("phone");
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState(profile.phone_country);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggle(next: boolean) {
    markUnsaved(false);
    setOpen(next);
    setCountry(profile.phone_country);
    setPhone(next ? toLocal(profile.phone) : "");
    setError("");
    setSaved(false);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const fullPhone = country && toInternational(phone, country);
    if (!fullPhone) return setError("This phone number is not correct for the country code.");
    setBusy(true);
    try {
      await saveInfo({ ...toInfo(profile), phone: fullPhone, phone_country: country });
      toggle(false);
      setSaved(true);
    } catch (failure) {
      setError(errorText(failure));
    }
    setBusy(false);
  }

  return (
    <Card title="Telephone" action={!open && <OutlineButton aria-label="Change telephone" onClick={() => toggle(true)}>Change</OutlineButton>}>
      <p>{profile.phone}</p>
      {saved && (
        <p role="status" className="font-semibold text-navy">
          Your new telephone is saved.
        </p>
      )}
      {open && (
        <form onSubmit={save} noValidate className={formClass}>
          <div className="min-w-0">
            <label htmlFor="new_phone" className="mb-1.5 block text-[15px]">
              Telephone
            </label>
            <div className="flex gap-1.5">
              <CountrySelect
                label="Tel country code"
                show="code"
                value={country}
                onSelect={(iso) => {
                  markUnsaved(true);
                  setError("");
                  setCountry(iso);
                }}
              />
              <input
                id="new_phone"
                type="tel"
                autoComplete="tel-national"
                value={phone}
                onChange={(event) => {
                  markUnsaved(true);
                  setError("");
                  setPhone(event.target.value);
                }}
                className={`${inputClass} min-w-0 flex-1`}
              />
            </div>
          </div>
          <FormEnd error={error} busy={busy} onCancel={() => toggle(false)} />
        </form>
      )}
    </Card>
  );
}