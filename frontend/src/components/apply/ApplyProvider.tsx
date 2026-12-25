"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ApiError, authApi, errorText } from "@/lib/api";
import {
  resumeError,
  type Answers,
  type Application,
  type AtsResult,
  type JobDetail,
  type Resume,
} from "@/lib/applications";
import { updateFlow } from "@/lib/flow";

type Step = "resume" | "questions" | "review" | "sent";

type Apply = {
  job: JobDetail;
  loading: boolean;
  loadError: string;
  application: Application | null;
  resumes: Resume[];
  picked: number | null;
  result: AtsResult | null;
  step: Step;
  answers: Answers;
  busy: boolean;
  error: string;
  notice: string;
  login: () => void;
  start: () => void;
  pick: (resumeId: number) => void;
  check: () => Promise<void>;
  upload: (file: File) => Promise<void>;
  remove: (resumeId: number) => Promise<void>;
  answer: (questionId: number, values: string[]) => void;
  back: () => void;
  review: () => void;
  send: () => Promise<void>;
  changeApplication: (application: Application) => void;
};

const NO_SCORE = "We could not read any text from this resume, so it has no score. You can still apply with it.";

const ApplyContext = createContext<Apply | null>(null);

export function useApply() {
  const value = useContext(ApplyContext);
  if (!value) throw new Error("useApply must be used inside ApplyProvider");
  return value;
}

function showPanel() {
  document.getElementById("apply-panel")?.scrollIntoView();
}

function findApplication(jobId: number) {
  return authApi<Application[]>(`/applications?job_id=${jobId}`).then((list) => list[0] ?? null);
}

function ApplyState({ job, children }: { job: JobDetail; children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const loggedIn = status === "user";
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [application, setApplication] = useState<Application | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [saved, setSaved] = useState<AtsResult | null>(null);
  const [step, setStep] = useState<Step>("resume");
  const [answers, setAnswers] = useState<Answers>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const hasQuestions = job.questions.length > 0;
  const result = saved && saved.resume_id === picked ? saved : null;

  useEffect(() => {
    if (!loggedIn) return;
    let active = true;
    Promise.all([
      findApplication(job.id),
      authApi<Resume[]>("/profile/resumes"),
      authApi<AtsResult>(`/ats/result/${job.id}`).catch(() => null),
    ])
      .then(([found, list, score]) => {
        if (!active) return;
        const scored = list.find((resume) => resume.id === score?.resume_id);
        setApplication(found);
        setResumes(list);
        setSaved(score);
        setPicked((scored ?? list[0])?.id ?? null);
        setLoaded(true);
      })
      .catch((failure) => active && setLoadError(errorText(failure)));
    return () => {
      active = false;
    };
  }, [loggedIn, job.id]);

  function login() {
    updateFlow({ next: `/jobs/${job.id}` });
    router.push("/login");
  }

  function start() {
    showPanel();
    if (!loggedIn || !loaded || busy || step !== "resume") return;
    setError("");
    if (picked === null) {
      setNotice("Upload a resume first, then press Apply.");
    } else {
      setNotice("");
      setStep(hasQuestions ? "questions" : "review");
    }
  }

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await task();
    } catch (failure) {
      setError(errorText(failure));
    }
    setBusy(false);
  }

  async function check() {
    await run(async () => {
      const body = { resume_id: picked, job_id: job.id };
      try {
        setSaved(await authApi<AtsResult>("/ats/check", { method: "POST", body }));
      } catch (failure) {
        const unreadable = failure instanceof ApiError && failure.status === 422;
        throw unreadable ? new ApiError(422, NO_SCORE) : failure;
      }
    });
  }

  async function upload(file: File) {
    const problem = resumeError(file);
    if (problem) return setError(problem);
    await run(async () => {
      const body = new FormData();
      body.append("file", file);
      const resume = await authApi<Resume>("/profile/resumes", { method: "POST", body });
      setResumes((current) => [resume, ...current]);
      setPicked(resume.id);
    });
  }

  async function remove(resumeId: number) {
    await run(async () => {
      try {
        await authApi(`/profile/resumes/${resumeId}`, { method: "DELETE" });
      } catch (failure) {
        const alreadyGone = failure instanceof ApiError && failure.status === 404;
        if (!alreadyGone) throw failure;
      }
      const left = resumes.filter((resume) => resume.id !== resumeId);
      setResumes(left);
      if (picked === resumeId) setPicked(left[0]?.id ?? null);
    });
  }

  function review() {
    const unanswered = job.questions.find((question) => !answers[question.id]?.length);
    if (unanswered) return setError(`Please answer: ${unanswered.text}`);
    setError("");
    setStep("review");
    showPanel();
  }

  function back() {
    setError("");
    setStep(step === "review" && hasQuestions ? "questions" : "resume");
    showPanel();
  }

  async function send() {
    await run(async () => {
      const body = {
        job_id: job.id,
        resume_id: picked,
        answers: job.questions.map((question) => ({ question_id: question.id, answer: answers[question.id] })),
      };
      try {
        setApplication(await authApi<Application>("/applications", { method: "POST", body }));
        setStep("sent");
      } catch (failure) {
        const found = failure instanceof ApiError && failure.status === 409 ? await findApplication(job.id) : null;
        if (!found || found.status === "withdrawn") throw failure;
        setApplication(found);
        setStep("resume");
      }
      showPanel();
    });
  }

  return (
    <ApplyContext.Provider
      value={{
        job,
        loading: status === "loading" || (loggedIn && !loaded && !loadError),
        loadError,
        application,
        resumes,
        picked,
        result,
        step,
        answers,
        busy,
        error,
        notice,
        login,
        start,
        pick: (resumeId) => {
          setPicked(resumeId);
          setError("");
          setNotice("");
        },
        check,
        upload,
        remove,
        answer: (questionId, values) => {
          setAnswers((current) => ({ ...current, [questionId]: values }));
          setError("");
        },
        back,
        review,
        send,
        changeApplication: (changed) => {
          setApplication(changed);
          setStep("resume");
          setAnswers({});
        },
      }}
    >
      {children}
    </ApplyContext.Provider>
  );
}

export default function ApplyProvider({ job, children }: { job: JobDetail; children: React.ReactNode }) {
  const { user } = useAuth();
  return (
    <ApplyState key={user?.id ?? "guest"} job={job}>
      {children}
    </ApplyState>
  );
}