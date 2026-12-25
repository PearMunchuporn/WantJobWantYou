"use client";

import { Field, TwoColumns } from "@/components/FormCard";
import {
  LANGUAGES,
  LEVELS,
  languageName,
  scoreRange,
  toOptions,
  today,
  type EnglishTest,
  type Language,
} from "@/lib/background";
import { useBackground } from "./BackgroundProvider";
import { SelectField } from "./Fields";
import ItemSection, { type FieldsProps, type SectionConfig } from "./ItemSection";
import SearchSelect from "./SearchSelect";

type LanguageForm = { language: string; level: string };
type TestForm = { test: string; score: string; date: string };

const TESTS = [
  { value: "IELTS", label: "IELTS" },
  { value: "TOEIC", label: "TOEIC" },
  { value: "TOEFL", label: "TOEFL iBT" },
];

function LanguageFields({ form, set, others }: FieldsProps<Language, LanguageForm>) {
  const used = others.map((item) => item.language);
  return (
    <TwoColumns>
      <SearchSelect
        label="Language"
        value={form.language}
        options={LANGUAGES.filter((option) => !used.includes(option.value))}
        onSelect={(language) => set({ language })}
      />
      <SelectField label="Proficiency" value={form.level} options={toOptions(LEVELS)} onSelect={(level) => set({ level })} />
    </TwoColumns>
  );
}

function LanguageSummary({ item }: { item: Language }) {
  return (
    <>
      <h3 className="text-base font-semibold">{languageName(item.language)}</h3>
      <p>{item.level}</p>
    </>
  );
}

function scoreHint(form: TestForm) {
  const range = scoreRange(form.test, form.date);
  if (range) return `From ${range.low} to ${range.high}`;
  if (form.test) return "Choose the test date first. TOEFL changed its scores on 21 Jan 2026.";
  return "Choose the test first";
}

function TestFields({ form, set, others }: FieldsProps<EnglishTest, TestForm>) {
  const used = others.map((item) => item.test);
  return (
    <>
      <TwoColumns>
        <SelectField
          label="Test"
          value={form.test}
          options={TESTS.filter((option) => !used.includes(option.value))}
          onSelect={(test) => set({ test, score: "" })}
        />
        <Field id="test_date" label="Test date" type="date" max={today()} value={form.date} onValue={(date) => set({ date })} />
      </TwoColumns>
      <Field id="score" label="Score" inputMode="decimal" maxLength={5} value={form.score} onValue={(score) => set({ score })}>
        <p className="mt-1 text-sm text-neutral-600">{scoreHint(form)}</p>
      </Field>
    </>
  );
}

function testLabel(test: string) {
  return TESTS.find((option) => option.value === test)?.label ?? test;
}

function TestSummary({ item }: { item: EnglishTest }) {
  const date = new Date(`${item.test_date}T00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return (
    <>
      <h3 className="text-base font-semibold">
        {testLabel(item.test)}: {item.score}
      </h3>
      <p className="text-sm text-neutral-600">Test date {date}</p>
    </>
  );
}

function checkTest(form: TestForm) {
  if (!form.test) return "Please choose a test.";
  if (!form.date) return "Please choose the test date.";
  if (form.date > today()) return "The test date is in the future.";
  const range = scoreRange(form.test, form.date);
  const score = Number(form.score);
  if (!range) return "";
  if (!form.score.trim() || !(score >= range.low && score <= range.high) || score % range.step !== 0) {
    return `${testLabel(form.test)} scores go from ${range.low} to ${range.high}, in steps of ${range.step}.`;
  }
  return "";
}

const languageConfig: SectionConfig<Language, LanguageForm> = {
  path: "languages",
  title: "Languages",
  addLabel: "Add language",
  max: 10,
  empty: { language: "", level: "" },
  toForm: (item) => ({ language: item.language, level: item.level }),
  check: (form) => {
    if (!form.language) return "Please choose a language.";
    return form.level ? "" : "Please choose your proficiency.";
  },
  toBody: (form) => form,
  nameOf: (item) => languageName(item.language),
  Fields: LanguageFields,
  Summary: LanguageSummary,
};

const testConfig: SectionConfig<EnglishTest, TestForm> = {
  path: "english-tests",
  title: "English test",
  addLabel: "Add English test",
  max: 3,
  fileLabel: "Score file (optional)",
  empty: { test: "", score: "", date: "" },
  toForm: (item) => ({ test: item.test, score: String(item.score), date: item.test_date }),
  check: checkTest,
  toBody: (form) => ({ test: form.test, score: Number(form.score), test_date: form.date }),
  nameOf: (item) => testLabel(item.test),
  Fields: TestFields,
  Summary: TestSummary,
};

export default function LanguageSections() {
  const { languages, english_tests } = useBackground().background;
  return (
    <>
      <ItemSection config={languageConfig} items={languages} />
      <ItemSection config={testConfig} items={english_tests} />
    </>
  );
}