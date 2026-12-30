"use client";

import { Field, TwoColumns } from "@/components/FormCard";
import { DEGREES, UNIVERSITIES, graduationYears, toOptions, type Education } from "@/lib/background";
import { useBackground } from "./BackgroundProvider";
import { SelectField, TextArea } from "./Fields";
import ItemSection, { type FieldsProps, type SectionConfig } from "./ItemSection";
import SearchSelect from "./SearchSelect";

const OTHER = "Other (type the name)";

type Form = {
  school: string;
  other: boolean;
  degree: string;
  field: string;
  year: string;
  activities: string;
};

function Fields({ form, set }: FieldsProps<Education, Form>) {
  const { first, last } = graduationYears();
  return (
    <>
      <SearchSelect
        label="School or university"
        value={form.other ? OTHER : form.school}
        options={toOptions([...UNIVERSITIES, OTHER])}
        alwaysShow={OTHER}
        onSelect={(value) => set(value === OTHER ? { other: true, school: "" } : { other: false, school: value })}
      />
      {form.other && (
        <Field id="school" label="School or university name" maxLength={150} value={form.school} onValue={(school) => set({ school })} />
      )}
      <TwoColumns>
        <SelectField label="Degree" value={form.degree} options={toOptions(DEGREES)} onSelect={(degree) => set({ degree })} />
        <Field id="field" label="Field of study (optional)" maxLength={100} value={form.field} onValue={(field) => set({ field })} />
      </TwoColumns>
      <TwoColumns>
        <Field
          id="graduation_year"
          label="Graduation year (or expected year)"
          inputMode="numeric"
          placeholder={String(last - 6)}
          value={form.year}
          onValue={(text) => set({ year: text.replace(/\D/g, "").slice(0, 4) })}
        >
          <p className="mt-1 text-sm text-neutral-600">
            From {first} to {last}
          </p>
        </Field>
      </TwoColumns>
      <TextArea
        label="Activities (optional)"
        max={500}
        placeholder="Clubs, projects, competitions"
        value={form.activities}
        onValue={(activities) => set({ activities })}
      />
    </>
  );
}

function Summary({ item }: { item: Education }) {
  const expected = item.graduation_year > new Date().getFullYear();
  return (
    <>
      <h3 className="text-base font-semibold">{item.school}</h3>
      <p>{[item.degree, item.field].filter(Boolean).join(", ")}</p>
      <p className="text-sm text-neutral-600">
        {expected ? "Expected graduation" : "Graduated"} {item.graduation_year}
      </p>
      {item.activities && <p className="whitespace-pre-line">Activities: {item.activities}</p>}
    </>
  );
}

function check(form: Form) {
  const { first, last } = graduationYears();
  const year = Number(form.year);
  if (!form.school.trim()) return "Please choose or type your school or university.";
  if (!form.degree) return "Please choose a degree.";
  if (!form.year) return "Please enter the graduation year.";
  if (year < first || year > last) return `The graduation year must be from ${first} to ${last}.`;
  return "";
}

const config: SectionConfig<Education, Form> = {
  path: "education",
  title: "Education",
  addLabel: "Add education",
  max: 5,
  fileLabel: "Degree certificate (optional)",
  secondFile: { path: "transcript", label: "Transcript (optional)", fileNameOf: (item) => item.transcript_name },
  empty: { school: "", other: false, degree: "", field: "", year: "", activities: "" },
  toForm: (item) => ({
    school: item.school,
    other: !UNIVERSITIES.includes(item.school),
    degree: item.degree,
    field: item.field,
    year: String(item.graduation_year),
    activities: item.activities,
  }),
  check,
  toBody: (form) => ({
    school: form.school,
    degree: form.degree,
    field: form.field,
    graduation_year: Number(form.year),
    activities: form.activities,
  }),
  nameOf: (item) => item.school,
  Fields,
  Summary,
};

export default function EducationSection() {
  return <ItemSection config={config} items={useBackground().background.education} />;
}