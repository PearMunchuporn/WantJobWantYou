"use client";

import { useId, useState } from "react";
import { ErrorText, inputClass } from "@/components/FormCard";
import { authFile, errorText } from "@/lib/api";
import { MONTHS, fileError, yearsBack, type Option } from "@/lib/background";

export const formClass =
  "mt-3.5 grid gap-4 rounded-lg bg-[#fff9c6] p-4 [&_button[aria-expanded]]:border [&_button[aria-expanded]]:border-neutral-500 [&_input:not([type=file])]:border [&_input:not([type=file])]:border-neutral-500 [&_select]:border [&_select]:border-neutral-500 [&_textarea]:border [&_textarea]:border-neutral-500";

export function Card({ title, note, action, children }: {
  title: string;
  note?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section aria-label={title} className="rounded-xl border border-neutral-300 bg-white px-4 pt-4 pb-5 sm:px-6">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-[19px] font-semibold">
          {title}
          {note && <span className="ml-2 text-sm font-normal text-neutral-600">{note}</span>}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function OutlineButton({ children, ...button }: React.ComponentProps<"button">) {
  return (
    <button type="button" className="min-h-11 rounded-lg border-[1.5px] border-navy bg-white px-4 font-medium text-navy hover:bg-blue-100/50" {...button}>
      {children}
    </button>
  );
}

export function LinkButton({ danger = false, children, ...button }: React.ComponentProps<"button"> & { danger?: boolean }) {
  return (
    <button type="button" className={`min-h-11 px-1.5 text-[15px] underline font-medium ${danger ? "text-red-500 hover:font-semibold" : " hover:font-semibold"}`} {...button}>
      {children}
    </button>
  );
}

export function FormEnd({ error, busy, saved, label = "Save", onCancel }: {
  error: string;
  busy: boolean;
  saved?: boolean;
  label?: string;
  onCancel?: () => void;
}) {
  return (
    <>
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3">
        {saved && (
          <span role="status" className="font-semibold text-navy">
            Saved
          </span>
        )}
        {onCancel && <LinkButton onClick={onCancel}>Cancel</LinkButton>}
        <button disabled={busy} className="min-h-11 rounded-lg bg-navy px-6 font-medium text-white disabled:opacity-60 hover:bg-blue-900">
          {busy ? "Please wait..." : label}
        </button>
      </div>
    </>
  );
}

export function SelectField({ label, value, options, onSelect }: {
  label: string;
  value: string;
  options: Option[];
  onSelect: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-[15px]">
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onSelect(event.target.value)} className={inputClass}>
        <option value="">Select</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function TextArea({ label, value, max, placeholder, onValue }: {
  label: string;
  value: string;
  max: number;
  placeholder?: string;
  onValue: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0 text-[15px]">
      <label htmlFor={id} className="mb-1.5 block">
        {label}
      </label>
      <textarea
        id={id}
        rows={4}
        maxLength={max}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onValue(event.target.value)}
        className="w-full rounded-xs bg-white px-3 py-2 text-base"
      />
      <p className="text-sm text-neutral-600">
        {value.length} / {max}
      </p>
    </div>
  );
}

export function CheckField({ label, checked, onCheck }: {
  label: string;
  checked: boolean;
  onCheck: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2.5 text-[15px]">
      <input type="checkbox" checked={checked} onChange={(event) => onCheck(event.target.checked)} className="size-5 accent-navy" />
      {label}
    </label>
  );
}

export function MonthYearField({ label, month, year, disabled = false, onMonth, onYear }: {
  label: string;
  month: string;
  year: string;
  disabled?: boolean;
  onMonth: (value: string) => void;
  onYear: (value: string) => void;
}) {
  const selectClass = `${inputClass} disabled:bg-neutral-200`;
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-1.5 text-[15px]">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <select aria-label={`${label} month`} value={month} onChange={(event) => onMonth(event.target.value)} className={selectClass}>
          <option value="">Month</option>
          {MONTHS.map((name, index) => (
            <option key={name} value={String(index + 1).padStart(2, "0")}>
              {name}
            </option>
          ))}
        </select>
        <select aria-label={`${label} year`} value={year} onChange={(event) => onYear(event.target.value)} className={selectClass}>
          <option value="">Year</option>
          {yearsBack(50).map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}

export function FileField({ label, fileName, onFile, onRemove, onError }: {
  label: string;
  fileName: string;
  onFile: (file: File) => void;
  onRemove: () => void;
  onError: (message: string) => void;
}) {
  const id = useId();

  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const problem = fileError(file);
    if (!problem) return onFile(file);
    event.target.value = "";
    onError(problem);
  }

  return (
    <div className="min-w-0 text-[15px]">
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {fileName ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <span className="min-w-0 break-all font-medium bg-yellow-300 py-2 px-2 rounded-md">{fileName}</span>
          <LinkButton danger onClick={onRemove}>
            Remove file
          </LinkButton>
        </div>
      ) : (
        <>
          <input id={id} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={pick} className="max-w-full file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-neutral-500 file:bg-neutral-200 file:px-4 file:py-2.5 hover:file:bg-neutral-300 duration-300" />
          <p className="mt-1 text-sm text-neutral-600">PDF, JPG or PNG, up to 5 MB</p>
        </>
      )}
    </div>
  );
}

export function OpenFile({ path, name }: { path: string; name: string }) {
  const [error, setError] = useState("");

  async function open() {
    setError("");
    const tab = window.open("", "_blank");
    try {
      const url = URL.createObjectURL(await authFile(path));
      if (tab) tab.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (failure) {
      tab?.close();
      setError(errorText(failure));
    }
  }

  if (!name) return null;
  return (
    <div className="text-sm">
      <button type="button" onClick={open} className="min-h-8 text-left break-all underline font-medium bg-yellow-200 rounded-md py-2 px-1">
        File: {name}
      </button>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
