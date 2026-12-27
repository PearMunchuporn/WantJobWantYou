"use client";

import { useState } from "react";
import { errorText } from "@/lib/api";
import { toInternational, toLocal } from "@/lib/countries";
import { nameError } from "@/lib/names";
import { passwordError } from "@/lib/password";
import type { Info } from "@/lib/types";
import CountrySelect from "./CountrySelect";
import FormCard, { Actions, ErrorText, Field, SubmitButton, TwoColumns, inputClass } from "./FormCard";
import PasswordFields from "./PasswordFields";
import TermsCheckbox from "./TermsCheckbox";

type Props = {
  email: string;
  info?: Info;
  withPassword: boolean;
  withTerms: boolean;
  onSave: (email: string, password: string, info: Info) => Promise<void>;
};

const EMPTY: Info = { first_name: "", middle_name: "", last_name: "", country: "", phone: "", phone_country: "" };

export default function InfoForm({ email: startEmail, info = EMPTY, withPassword, withTerms, onSave }: Props) {
  const [email, setEmail] = useState(startEmail);
  const [firstName, setFirstName] = useState(info.first_name);
  const [middleName, setMiddleName] = useState(info.middle_name);
  const [lastName, setLastName] = useState(info.last_name);
  const [country, setCountry] = useState(info.country);
  const [phoneCountry, setPhoneCountry] = useState(info.phone_country);
  const [phone, setPhone] = useState(toLocal(info.phone));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function chooseCountry(iso: string) {
    setCountry(iso);
    setPhoneCountry(iso);
  }

  async function submit() {
    const passwordProblem = withPassword ? passwordError(password, confirm) : "";
    const nameProblem = nameError(firstName, middleName, lastName);
    if (nameProblem) return setError(nameProblem);
    if (passwordProblem) return setError(passwordProblem);
    if (!country) return setError("Please choose your country.");
    const fullPhone = toInternational(phone, phoneCountry);
    if (!fullPhone) return setError("This phone number is not correct for the country code.");

    setError("");
    setBusy(true);
    try {
      await onSave(email, password, {
        first_name: firstName.trim(),
        middle_name: middleName.trim(),
        last_name: lastName.trim(),
        country,
        phone: fullPhone,
        phone_country: phoneCountry,
      });
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  return (
    <FormCard title="Register" onSubmit={submit}>
      <Field id="first_name" label="First name" autoComplete="given-name" maxLength={100} required value={firstName} onValue={setFirstName} />
      <Field id="middle_name" label="Middle name (optional)" autoComplete="additional-name" maxLength={100} value={middleName} onValue={setMiddleName} />
      <Field id="last_name" label="Last Name" autoComplete="family-name" maxLength={100} required value={lastName} onValue={setLastName} />
      <Field id="email" label="Email" type="email" autoComplete="email" required readOnly={!withPassword} value={email} onValue={setEmail} />
      {withPassword && (
        <PasswordFields
          label="Password"
          confirmLabel="Confirm Password"
          password={password}
          confirm={confirm}
          onPassword={setPassword}
          onConfirm={setConfirm}
        />
      )}
      <TwoColumns>
        <div className="min-w-0">
          <span className="mb-1.5 block text-[15px]">Country</span>
          <CountrySelect label="Country" show="name" value={country} onSelect={chooseCountry} />
        </div>
        <div className="min-w-0">
          <label htmlFor="phone" className="mb-1.5 block text-[15px]">
            Tel
          </label>
          <div className="flex gap-1.5">
            <CountrySelect label="Tel country code" show="code" value={phoneCountry} onSelect={setPhoneCountry} />
            <input
              id="phone"
              type="tel"
              autoComplete="tel-national"
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={`${inputClass} min-w-0 flex-1`}
            />
          </div>
        </div>
      </TwoColumns>
      {withTerms && <TermsCheckbox />}
      <ErrorText>{error}</ErrorText>
      <Actions>
        <SubmitButton busy={busy}>Register</SubmitButton>
      </Actions>
    </FormCard>
  );
}
