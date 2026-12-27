"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { ErrorText } from "@/components/FormCard";
import { dateText, type Application } from "@/lib/applications";
import { useApply } from "./ApplyProvider";
import QuestionStep from "./QuestionStep";
import ResumeStep from "./ResumeStep";
import ReviewStep from "./ReviewStep";
import StatusBadge from "./StatusBadge";
import Withdraw from "./Withdraw";

const title = "mb-3 text-[22px] leading-tight font-semibold";

function LoginFirst() {
  const { login } = useApply();
  return (
    <>
      <h2 className={title}>Check your ATS score and apply</h2>
      <p className="mb-4 font-medium">Log in to see how your resume matches this job, then apply with the best resume.</p>
      <button type="button" onClick={login} className="min-h-11 w-full rounded-lg bg-navy px-6 font-medium text-white hover:bg-blue-900">
        Log in
      </button>
    </>
  );
}

function AlreadyApplied({ application }: { application: Application }) {
  const { step, changeApplication } = useApply();
  const sent = step === "sent";
  return (
    <>
      <h2 className={title}>{sent ? "Application sent" : "You applied to this job"}</h2>
      {sent && <p role="status">We will send a confirmation to your email.</p>}
      <div className="my-3.5 rounded-[10px] bg-white p-4 break-words">
        <StatusBadge status={application.status} />
        <p className="mt-2.5">Resume: {application.resume_name}</p>
        <p>Applied: {dateText(application.applied_at)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href="/applied" className="flex min-h-11 items-center rounded-lg bg-navy px-6 font-medium text-white hover:bg-blue-900">
          See Applied Jobs
        </Link>
        <Withdraw application={application} onChange={changeApplication} />
      </div>
    </>
  );
}

function PanelContent() {
  const { status } = useAuth();
  const { job, loading, loadError, application, step } = useApply();
  const applied = application !== null && application.status !== "withdrawn";

  if (loading) return <p>Loading...</p>;
  if (applied) return <AlreadyApplied application={application} />;
  if (job.status !== "open") return <p className="font-semibold">This job is closed.</p>;
  if (status === "guest") return <LoginFirst />;
  if (loadError) return <ErrorText>{loadError}</ErrorText>;
  if (step === "questions") return <QuestionStep />;
  if (step === "review") return <ReviewStep />;
  return <ResumeStep />;
}

export default function ApplyPanel() {
  return (
    <section
      id="apply-panel"
      aria-label="ATS score and apply"
      className="scroll-mt-3 rounded-[18px] bg-brand px-4 py-6 sm:px-6"
    >
      <PanelContent />
    </section>
  );
}