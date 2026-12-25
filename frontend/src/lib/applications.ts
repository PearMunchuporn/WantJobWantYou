import type { Job } from "./jobs";

export type Question = {
  id: number;
  text: string;
  type: "yes_no" | "single" | "multiple";
  options: string[];
};

export type JobDetail = Omit<Job, "company"> & {
  level: string;
  status: string;
  description: string;
  responsibilities: string;
  requirements: string;
  nice_to_have: string;
  benefits: string;
  questions: Question[];
  company: Job["company"] & { location: string; about: string };
};

export type Resume = {
  id: number;
  filename: string;
  uploaded_at: string;
};

type Skills = { matched: string[]; missing: string[] };

export type AtsResult = {
  job_id: string;
  resume_id: number | null;
  score: number;
  skill_score: number;
  semantic_score: number;
  required: Skills;
  nice_to_have: Skills;
  maybe: string[];
};

export type Application = {
  id: number;
  job_id: number;
  job_title: string;
  company_name: string;
  resume_id: number;
  resume_name: string;
  status: string;
  applied_at: string;
  viewed_at: string | null;
  can_withdraw: boolean;
};

export type ApplicationDetail = Application & {
  answers: { question_id: number; question_text: string; answer: string[] }[];
};

export type Answers = Record<number, string[]>;

export const MAX_RESUMES = 10;
const MAX_RESUME_SIZE = 5 * 1024 * 1024;

export function resumeError(file: File) {
  if (!file.name.toLowerCase().endsWith(".pdf")) return "Only PDF files are allowed.";
  if (file.size > MAX_RESUME_SIZE) return "The file is larger than 5 MB.";
  return "";
}

export function lines(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/^-\s*/, "").trim())
    .filter(Boolean);
}

export function dateText(value: string) {
  const time = value.endsWith("Z") ? value : `${value}Z`;
  return new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function statusLabel(status: string) {
  if (status === "submitted") return "Submitted";
  if (status === "withdrawn") return "Withdrawn";
  return "Viewed";
}

export function scoreLevel(score: number) {
  if (score >= 75) return { label: "Strong match", text: "text-[#176b2c]", bar: "bg-[#259447]" };
  if (score >= 50) return { label: "Fair match", text: "text-[#855200]", bar: "bg-[#f0a400]" };
  return { label: "Low match", text: "text-danger", bar: "bg-[#d01c34]" };
}