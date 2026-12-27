"use client";

import { ErrorText } from "@/components/FormCard";
import { MAX_RESUMES } from "@/lib/applications";
import { useApply } from "./ApplyProvider";
import ResumeRow from "./ResumeRow";
import ScoreCard from "./ScoreCard";

const button = "min-h-11 w-full rounded-lg border-[1.5px] border-navy px-6 font-medium disabled:opacity-50";

export default function ResumeStep() {
  const { application, resumes, picked, result, busy, error, notice, check, upload, start } = useApply();
  const full = resumes.length >= MAX_RESUMES;
  return (
    <>
      <h2 className="mb-3 text-[22px] leading-tight font-semibold">Check your ATS score and apply</h2>
      {application && <p className="mb-3">You withdrew your application. You can apply again.</p>}
      {notice && (
        <p role="status" className="mb-3 rounded-md bg-navy px-3.5 py-2 text-white">
          {notice}
        </p>
      )}
      {resumes.length > 0 && (
        <fieldset disabled={busy}>
          <legend className="mb-1.5 font-semibold">
            Choose a resume ({resumes.length} of {MAX_RESUMES})
          </legend>
          <div className="mb-2 max-h-96 overflow-y-auto">
            {resumes.map((resume) => (
              <ResumeRow key={resume.id} resume={resume} />
            ))}
          </div>
        </fieldset>
      )}
      {full ? (
        <p className="mb-3.5">You have {MAX_RESUMES} resumes. Delete one to upload a new one.</p>
      ) : (
        <label
          className={`mb-3.5 flex min-h-12 items-center justify-center rounded-md border-[1.5px] border-dashed border-navy px-3 py-1 text-center focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-navy ${busy ? "opacity-50" : "cursor-pointer hover:bg-blue-100/50"}`}
        >
          <input
            type="file"
            accept="application/pdf,.pdf"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) upload(file);
            }}
            className="sr-only"
          />
          Upload a new resume (PDF, up to 5 MB)
        </label>
      )}
      <ErrorText>{error}</ErrorText>
      {result ? (
        <ScoreCard result={result} />
      ) : (
        <button
          type="button"
          disabled={busy || picked === null}
          onClick={check}
          className={`${button} my-2.5 bg-white text-navy enabled:hover:bg-blue-100/50`}
        >
          {busy ? "Please wait..." : "Check my ATS score (optional)"}
        </button>
      )}
      <button
        type="button"
        disabled={busy || picked === null}
        onClick={start}
        className={`${button} bg-navy text-white enabled:hover:bg-blue-900`}
      >
        Apply with this resume
      </button>
    </>
  );
}
