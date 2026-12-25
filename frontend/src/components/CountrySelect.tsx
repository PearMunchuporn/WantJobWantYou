"use client";

import { useState } from "react";
import { COUNTRIES, searchCountries, type Country } from "@/lib/countries";
import { inputClass } from "./FormCard";

type Props = {
  label: string;
  value: string;
  show: "name" | "code";
  onSelect: (iso: string) => void;
};

function Flag({ country }: { country: Country }) {
  return <span aria-hidden="true" className={`fi fi-${country.flag} shrink-0`} />;
}

export default function CountrySelect({ label, value, show, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = COUNTRIES.find((country) => country.iso === value);
  const results = open ? searchCountries(search) : [];
  const text = show === "name" ? selected?.name : selected && `+${selected.code}`;

  function toggle() {
    setSearch("");
    setOpen(!open);
  }

  function choose(iso: string) {
    onSelect(iso);
    setOpen(false);
  }

  function handleKey(event: React.KeyboardEvent) {
    if (event.key === "Escape") setOpen(false);
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      if (results[0]) choose(results[0].iso);
    }
  }

  return (
    <div
      className={show === "name" ? "relative" : "relative w-28 shrink-0"}
      onKeyDown={handleKey}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={`${label}: ${selected ? `${selected.name} +${selected.code}` : "not selected"}`}
        aria-expanded={open}
        onClick={toggle}
        className={`${inputClass} flex items-center gap-2`}
      >
        {selected && <Flag country={selected} />}
        <span className="min-w-0 flex-1 truncate text-left">{text ?? "Select"}</span>
        <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="#111111" strokeWidth="1.6">
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div
          tabIndex={-1}
          className="absolute bottom-12 left-0 z-10 w-[290px] rounded-md border border-navy bg-white p-2 outline-none"
        >
          <input
            autoFocus
            aria-label={`Search ${label}`}
            placeholder="Search name or code"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-11 w-full rounded border border-neutral-500 px-3"
          />
          <ul className="mt-1.5 h-52 overflow-y-auto">
            {results.map((country) => (
              <li key={country.iso}>
                <button
                  type="button"
                  onClick={() => choose(country.iso)}
                  className="flex min-h-11 w-full items-center gap-2.5 px-2 text-left text-[15px] hover:bg-neutral-100"
                >
                  <Flag country={country} />
                  <span className="flex-1">{country.name}</span>
                  <span>+{country.code}</span>
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="p-2 text-[15px]">No country found</li>}
          </ul>
        </div>
      )}
    </div>
  );
}