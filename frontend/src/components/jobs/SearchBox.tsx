"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { homeLink, type Filters } from "@/lib/jobs";

export default function SearchBox({ filters }: { filters: Filters }) {
  const router = useRouter();
  const [word, setWord] = useState(filters.q);

  function search(q: string) {
    router.push(homeLink({ ...filters, q }));
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        search(word.trim());
      }}
      className="flex h-11 min-w-0 flex-[1_1_280px] items-center gap-3 rounded-md bg-white pl-4"
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#333333" strokeWidth="1.6" className="shrink-0">
        <circle cx="7.5" cy="7.5" r="5.5" />
        <path d="M12 12l4.5 4.5" />
      </svg>
      <input
        aria-label="Search job"
        placeholder="Search job..."
        maxLength={100}
        value={word}
        onChange={(event) => setWord(event.target.value)}
        className="h-full min-w-0 flex-1 outline-none"
      />
      {word && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setWord("");
            if (filters.q) search("");
          }}
          className="h-11 w-11 shrink-0 text-xl"
        >
          ×
        </button>
      )}
    </form>
  );
}