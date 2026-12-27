"use client";

import { ErrorText } from "@/components/FormCard";
import { useApply } from "./ApplyProvider";

export default function ReviewStep() {
  const { job, resumes, picked, answers, busy, error, back, send } = useApply();
  const resume = resumes.find((item) => item.id === picked);
  return (
    <>
      <h2 className="mb-3 text-[22px] leading-tight font-semibold">Do you want to apply for this job?</h2>
      <div className="my-3.5 rounded-[10px] bg-white p-4 break-words">
        <p className="text-lg font-semibold">{job.title}</p>
        <p>{job.company.name}</p>
        <dl className="mt-3 border-t border-neutral-300 pt-2.5">
          <dt className="text-sm text-neutral-600">Resume</dt>
          <dd>{resume?.filename}</dd>
          {job.questions.map((question) => (
            <div key={question.id} className="mt-2">
              <dt className="text-sm text-neutral-600">{question.text}</dt>
              <dd>{answers[question.id]?.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ErrorText>{error}</ErrorText>
      <button
        type="button"
        disabled={busy}
        onClick={send}
        className="min-h-11 w-full rounded-lg bg-navy px-6 font-medium text-white disabled:opacity-60 hover:bg-blue-900"
      >
        {busy ? "Please wait..." : "Yes, send application"}
      </button>
      <button type="button" disabled={busy} onClick={back} className="mt-1.5 min-h-11 underline disabled:opacity-60 hover:font-medium">
        Go back and edit
      </button>
    </>
  );
}