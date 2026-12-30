"use client";

import { Field, TwoColumns } from "@/components/FormCard";
import {
  LANGUAGES,
  LEVELS,
  TEST_LEVELS,
  dayMonthYear,
  languageName,
  scoreRange,
  toOptions,
  today,
  type EnglishTest,
  type Language,
  type LanguageTest,
} from "@/lib/background";
import { useBackground } from "./BackgroundProvider";
import { SelectField } from "./Fields";
import ItemSection, { type FieldsProps, type SectionConfig } from "./ItemSection";
import SearchSelect from "./SearchSelect";

type LanguageForm = { language: string; level: string };
type TestForm = { test: string; score: string; date: string };
type OtherForm = { language: string; test: string; typed: boolean; level: string; date: string };

const OTHER = "Other (type the name)";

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

function TestFields({ form, set }: FieldsProps<EnglishTest, TestForm>) {
  return (
    <>
      <TwoColumns>
        <SelectField
          label="Test"
          value={form.test}
          options={TESTS}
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
  return (
    <>
      <h3 className="text-base font-semibold">
        {testLabel(item.test)}: {item.score}
      </h3>
      <p className="text-sm text-neutral-600">Test date {dayMonthYear(item.test_date)}</p>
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

function OtherFields({ form, set }: FieldsProps<LanguageTest, OtherForm>) {
  const known = TEST_LEVELS[form.language];
  return (
    <>
      <TwoColumns>
        <SearchSelect
          label="Language"
          value={form.language}
          options={LANGUAGES.filter((option) => option.value !== "en")}
          onSelect={(language) => set({ language, test: "", level: "", typed: !TEST_LEVELS[language] })}
        />
        {known && (
          <SelectField
            label="Test"
            value={form.typed ? OTHER : form.test}
            options={toOptions([known.test, OTHER])}
            onSelect={(value) => set({ typed: value === OTHER, test: value === OTHER ? "" : value, level: "" })}
          />
        )}
      </TwoColumns>
      {form.typed && (
        <TwoColumns>
          <Field id="test_name" label="Test name" maxLength={50} value={form.test} onValue={(test) => set({ test })} />
          <Field id="test_level" label="Level or score" maxLength={20} value={form.level} onValue={(level) => set({ level })} />
        </TwoColumns>
      )}
      <TwoColumns>
        {known && !form.typed && form.test && (
          <SelectField label="Level" value={form.level} options={toOptions(known.levels)} onSelect={(level) => set({ level })} />
        )}
        <Field id="other_test_date" label="Test date" type="date" max={today()} value={form.date} onValue={(date) => set({ date })} />
      </TwoColumns>
    </>
  );
}

function OtherSummary({ item }: { item: LanguageTest }) {
  return (
    <>
      <h3 className="text-base font-semibold">
        {languageName(item.language)}, {item.test}: {item.level}
      </h3>
      <p className="text-sm text-neutral-600">Test date {dayMonthYear(item.test_date)}</p>
    </>
  );
}

function checkOther(form: OtherForm) {
  if (!form.language) return "Please choose a language.";
  if (!form.test.trim()) return form.typed ? "Please enter the test name." : "Please choose a test.";
  if (!form.level.trim()) return form.typed ? "Please enter your level or score." : "Please choose your level.";
  if (!form.date) return "Please choose the test date.";
  if (form.date > today()) return "The test date is in the future.";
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
  max: 10,
  fileLabel: "Score file (optional)",
  empty: { test: "", score: "", date: "" },
  toForm: (item) => ({ test: item.test, score: String(item.score), date: item.test_date }),
  check: checkTest,
  toBody: (form) => ({ test: form.test, score: Number(form.score), test_date: form.date }),
  nameOf: (item) => `${testLabel(item.test)}, ${dayMonthYear(item.test_date)}`,
  Fields: TestFields,
  Summary: TestSummary,
};

const otherConfig: SectionConfig<LanguageTest, OtherForm> = {
  path: "language-tests",
  title: "Other language tests",
  addLabel: "Add other language test",
  max: 10,
  fileLabel: "Result file (optional)",
  empty: { language: "", test: "", typed: false, level: "", date: "" },
  toForm: (item) => ({
    language: item.language,
    test: item.test,
    typed: TEST_LEVELS[item.language]?.test !== item.test,
    level: item.level,
    date: item.test_date,
  }),
  check: checkOther,
  toBody: (form) => ({ language: form.language, test: form.test, level: form.level, test_date: form.date }),
  nameOf: (item) => `${languageName(item.language)}, ${item.test}, ${dayMonthYear(item.test_date)}`,
  Fields: OtherFields,
  Summary: OtherSummary,
};

export default function LanguageSections() {
  const { languages, english_tests, language_tests } = useBackground().background;
  return (
    <>
      <ItemSection config={languageConfig} items={languages} />
      <ItemSection config={testConfig} items={english_tests} />
      <ItemSection config={otherConfig} items={language_tests} />
    </>
  );
}