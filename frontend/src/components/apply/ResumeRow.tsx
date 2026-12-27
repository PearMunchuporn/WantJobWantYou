"use client";

import { useState } from "react";
import { dateText, type Resume } from "@/lib/applications";
import { useApply } from "./ApplyProvider";

const link = "min-h-11 underline disabled:opacity-60";

export default function ResumeRow({ resume }: { resume: Resume }) {
  const { picked, busy, pick, remove } = useApply();
  const [asking, setAsking] = useState(false);

  async function confirm() {
    await remove(resume.id);
    setAsking(false);
  }

  return (
    <div className="mb-2 rounded-md bg-white px-3.5 py-1.5 hover:bg-yellow-100 duration-500">
      <div className="flex items-center gap-3">
        <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3">
          <input
            type="radio"
            name="resume"
            checked={picked === resume.id}
            onChange={() => pick(resume.id)}
            className="size-5 shrink-0 accent-navy"
          />
          <span className="min-w-0 break-words">
            {resume.filename}
            <span className="block text-sm text-neutral-600">Uploaded {dateText(resume.uploaded_at)}</span>
          </span>
        </label>
        {!asking && (
          <button
            type="button"
            title="Delete"
            aria-label={`Delete ${resume.filename}`}
            onClick={() => setAsking(true)}
            className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-red-400/20 hover:text-red-500 disabled:opacity-60"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 5.5h14M7.5 5.5V3h5v2.5M5 5.5l.8 12h8.4l.8-12M8.3 9v5M11.7 9v5" />
            </svg>
          </button>
        )}
      </div>
      {asking && (
        <div className="border-t border-neutral-300 pt-1.5">
          <p>Delete this resume?</p>
          <div className="flex flex-wrap gap-x-5">
            <button type="button" onClick={confirm} className={`${link} text-danger`}>
              {busy ? "Please wait..." : "Yes, delete"}
            </button>
            <button type="button" onClick={() => setAsking(false)} className={link}>
              Keep it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}