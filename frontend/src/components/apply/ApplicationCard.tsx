"use client";

import Link from "next/link";
import { useState } from "react";
import { ErrorText } from "@/components/FormCard";
import { authApi, errorText } from "@/lib/api";
import { dateText, type Application, type ApplicationDetail } from "@/lib/applications";
import StatusBadge from "./StatusBadge";
import Withdraw from "./Withdraw";

type Props = {
  application: Application;
  onChange: (application: Application) => void;
};

export default function ApplicationCard({ application, onChange }: Props) {
  const [detail, setDetail] = useState<ApplicationDetail | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const jobLink = `/jobs/${application.job_id}`;

  async function toggle() {
    setOpen(!open);
    if (open || detail) return;
    setError("");
    try {
      setDetail(await authApi<ApplicationDetail>(`/applications/${application.id}`));
    } catch (failure) {
      setError(errorText(failure));
      setOpen(false);
    }
  }

  return (
    <li className="mb-3.5 rounded-[10px] border border-neutral-400 px-5 py-4 text-[15px] break-words hover:border-neutral-600">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5">
        <div className="min-w-0">
          <h2 className="text-lg leading-snug font-semibold">
            <Link href={jobLink} className="hover:underline">
              {application.job_title}
            </Link>
          </h2>
          <p className="text-base">{application.company_name}</p>
        </div>
        <StatusBadge status={application.status} />
      </div>
      <p>Resume: {application.resume_name}</p>
      <p>Applied: {dateText(application.applied_at)}</p>
      <div className="flex flex-wrap items-start gap-x-5">
        <button type="button" aria-expanded={open} onClick={toggle} className="min-h-11 underline hover:font-medium">
          {open ? "Hide my answers" : "Show my answers"}
        </button>
        {application.status === "withdrawn" && (
          <Link href={jobLink} className="flex min-h-11 items-center underline hover:font-medium">
            Apply again
          </Link>
        )}
        <Withdraw application={application} onChange={onChange} />
      </div>
      <ErrorText>{error}</ErrorText>
      {open && (
        <div className="mt-2 rounded-lg bg-neutral-100 px-4 py-3">
          {!detail && <p>Loading...</p>}
          {detail?.answers.length === 0 && <p>This job had no questions.</p>}
          <dl>
            {detail?.answers.map((item) => (
              <div key={item.question_id} className="mb-2 last:mb-0">
                <dt className="text-sm text-neutral-600">{item.question_text}</dt>
                <dd>{item.answer.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </li>
  );
}