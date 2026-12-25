"use client";

import { useId, useState } from "react";
import { inputClass } from "@/components/FormCard";
import type { Option } from "@/lib/background";

type Props = {
  label: string;
  value: string;
  options: Option[];
  onSelect: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  alwaysShow?: string;
};

function plain(text: string) {
  return text.toLowerCase().replace(/[\s-]/g, "");
}

function Flag({ code }: { code?: string }) {
  return code ? <span aria-hidden="true" className={`fi fi-${code} shrink-0`} /> : null;
}

export default function SearchSelect({
  label,
  value,
  options,
  onSelect,
  placeholder = "Select",
  disabled = false,
  alwaysShow,
}: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = options.find((option) => option.value === value);
  const results = open
    ? options.filter((option) => option.value === alwaysShow || plain(option.label).includes(plain(search)))
    : [];

  function choose(option: Option) {
    onSelect(option.value);
    setOpen(false);
    document.getElementById(id)?.focus();
  }

  function handleKey(event: React.KeyboardEvent) {
    if (event.key === "Escape") setOpen(false);
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      if (results[0]) choose(results[0]);
    }
  }

  return (
    <div className="min-w-0">
      <span id={`${id}-label`} className="mb-1.5 block text-[15px]">
        {label}
      </span>
      <div
        className="relative"
        onKeyDown={handleKey}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
      >
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}`}
          onClick={() => {
            setSearch("");
            setOpen(!open);
          }}
          className={`${inputClass} flex items-center gap-2 disabled:bg-neutral-200 disabled:text-neutral-600`}
        >
          <Flag code={selected?.flag} />
          <span className="min-w-0 flex-1 truncate text-left">{selected?.label ?? placeholder}</span>
          <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M1 1.5l5 5 5-5" />
          </svg>
        </button>
        {open && (
          <div
            tabIndex={-1}
            className="absolute top-12 right-0 left-0 z-10 min-w-[260px] rounded-md border border-navy bg-white p-2 outline-none"
          >
            <input
              autoFocus
              aria-label={`Search ${label}`}
              placeholder="Type to search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 w-full rounded px-3"
            />
            <ul className="mt-1.5 max-h-52 overflow-y-auto">
              {results.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    onClick={() => choose(option)}
                    className="flex min-h-11 w-full items-center gap-2.5 px-2 text-left text-[15px] hover:bg-neutral-100"
                  >
                    <Flag code={option.flag} />
                    <span>{option.label}</span>
                  </button>
                </li>
              ))}
              {results.length === 0 && <li className="p-2 text-[15px]">Nothing found</li>}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}