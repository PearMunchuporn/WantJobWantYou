export type Address = {
  country: string;
  line: string;
  province: string;
  district: string;
  subdistrict: string;
  city: string;
  state: string;
  postcode: string;
};

export type Work = {
  id: number;
  company: string;
  title: string;
  responsibilities: string;
  start_date: string;
  end_date: string | null;
  file_name: string;
  work_email: string;
  work_email_verified: boolean;
};

export type Education = {
  id: number;
  school: string;
  degree: string;
  field: string;
  graduation_year: number;
  activities: string;
  file_name: string;
  transcript_name: string;
};

export type Topic = "professional" | "training" | "skill";

export type Certificate = {
  id: number;
  topic: Topic;
  name: string;
  organization: string;
  issue_date: string | null;
  file_name: string;
};

export type Language = {
  id: number;
  language: string;
  level: string;
};

export type EnglishTest = {
  id: number;
  test: string;
  score: number;
  test_date: string;
  file_name: string;
};

export type LanguageTest = {
  id: number;
  language: string;
  test: string;
  level: string;
  test_date: string;
  file_name: string;
};

export type Background = {
  address: Address | null;
  work: Work[];
  education: Education[];
  certificates: Certificate[];
  languages: Language[];
  english_tests: EnglishTest[];
  language_tests: LanguageTest[];
};

export type Option = { value: string; label: string; flag?: string };

export const SECTIONS = [
  { key: "personal", title: "Personal profile" },
  { key: "work", title: "Work experience" },
  { key: "education", title: "Education" },
  { key: "certificates", title: "Certificates" },
  { key: "languages", title: "Language skills" },
] as const;

export type SectionKey = (typeof SECTIONS)[number]["key"];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const UNIVERSITIES = [..."ABCDEFGHIJ"].map((letter) => `${letter.repeat(3)} University`);
export const LEVELS = ["Basic", "Conversational", "Fluent", "Native"];
export const TEST_LEVELS: Record<string, { test: string; levels: string[] }> = {
  ja: { test: "JLPT", levels: ["N1", "N2", "N3", "N4", "N5"] },
  ko: { test: "TOPIK", levels: ["Level 1", "Level 2", "Level 3", "Level 4", "Level 5", "Level 6"] },
  zh: { test: "HSK", levels: ["Level 1", "Level 2", "Level 3", "Level 4", "Level 5", "Level 6", "Level 7", "Level 8", "Level 9"] },
};
export const DEGREES = [
  "High school",
  "Vocational certificate",
  "Diploma",
  "Bachelor's degree",
  "Master's degree",
  "Doctorate",
  "Other",
];

const LANGUAGE_CODES =
  "th en zh yue ja ko vi id ms my km lo fil hi bn ta te ur ne si ar fa he tr ru uk pl cs hu ro bg el de fr es pt it nl sv no da fi";
const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

export function languageName(code: string) {
  return languageNames.of(code) ?? code;
}

export const LANGUAGES: Option[] = LANGUAGE_CODES.split(" ")
  .map((code) => ({ value: code, label: languageName(code) }))
  .sort((a, b) => a.label.localeCompare(b.label));

export function toOptions(values: string[]): Option[] {
  return values.map((value) => ({ value, label: value }));
}

export function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${String(now.getDate()).padStart(2, "0")}`;
}

export function yearsBack(count: number) {
  const year = new Date().getFullYear();
  return Array.from({ length: count + 1 }, (_, index) => String(year - index));
}

export function monthYear(date: string) {
  return `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
}

export function dayMonthYear(date: string) {
  return new Date(`${date}T00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function graduationYears() {
  const year = new Date().getFullYear();
  return { first: year - 100, last: year + 6 };
}

export function scoreRange(test: string, date: string) {
  if (test === "IELTS") return { low: 0, high: 9, step: 0.5 };
  if (test === "TOEIC") return { low: 10, high: 990, step: 5 };
  if (test === "TOEFL" && date) {
    return date >= "2026-01-21" ? { low: 1, high: 6, step: 0.5 } : { low: 0, high: 120, step: 1 };
  }
  return null;
}

export function fileError(file: File) {
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) return "The file must be PDF, JPG or PNG.";
  if (file.size > 5 * 1024 * 1024) return "The file must be 5 MB or smaller.";
  return "";
}