"use client";

import { Field, TwoColumns } from "@/components/FormCard";
import { monthYear, today, type Work } from "@/lib/background";
import { useBackground } from "./BackgroundProvider";
import { CheckField, MonthYearField, TextArea } from "./Fields";
import ItemSection, { type FieldsProps, type SectionConfig } from "./ItemSection";

type Form = {
  company: string;
  title: string;
  responsibilities: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  current: boolean;
};

function Fields({ form, set }: FieldsProps<Work, Form>) {
  return (
    <>
      <TwoColumns>
        <Field id="company" label="Company" maxLength={100} value={form.company} onValue={(company) => set({ company })} />
        <Field id="job_title" label="Job title" maxLength={100} value={form.title} onValue={(title) => set({ title })} />
      </TwoColumns>
      <TextArea
        label="Work and responsibilities"
        max={1000}
        value={form.responsibilities}
        onValue={(responsibilities) => set({ responsibilities })}
      />
      <TwoColumns>
        <MonthYearField
          label="Start"
          month={form.startMonth}
          year={form.startYear}
          onMonth={(startMonth) => set({ startMonth })}
          onYear={(startYear) => set({ startYear })}
        />
        <MonthYearField
          label="End"
          month={form.endMonth}
          year={form.endYear}
          disabled={form.current}
          onMonth={(endMonth) => set({ endMonth })}
          onYear={(endYear) => set({ endYear })}
        />
      </TwoColumns>
      <CheckField
        label="I work here now"
        checked={form.current}
        onCheck={(current) => set(current ? { current, endMonth: "", endYear: "" } : { current })}
      />
    </>
  );
}

function Summary({ item }: { item: Work }) {
  return (
    <>
      <h3 className="text-base font-semibold">{item.title}</h3>
      <p>{item.company}</p>
      <p className="text-sm text-neutral-600">
        {monthYear(item.start_date)} - {item.end_date ? monthYear(item.end_date) : "Now"}
      </p>
      <p className="whitespace-pre-line">{item.responsibilities}</p>
    </>
  );
}

function check(form: Form) {
  const start = `${form.startYear}-${form.startMonth}-01`;
  const end = `${form.endYear}-${form.endMonth}-01`;
  if (!form.company.trim()) return "Please enter the company.";
  if (!form.title.trim()) return "Please enter your job title.";
  if (!form.responsibilities.trim()) return "Please enter your work and responsibilities.";
  if (!form.startMonth || !form.startYear) return "Please choose the start month and year.";
  if (start > today()) return "The start date is in the future.";
  if (form.current) return "";
  if (!form.endMonth || !form.endYear) return 'Please choose the end month and year, or tick "I work here now".';
  if (end < start) return "The end date is before the start date.";
  if (end > today()) return "The end date is in the future.";
  return "";
}

const config: SectionConfig<Work, Form> = {
  path: "work",
  title: "Work experience",
  addLabel: "Add work experience",
  max: 5,
  fileLabel: "Certificate of employment (optional)",
  empty: {
    company: "",
    title: "",
    responsibilities: "",
    startMonth: "",
    startYear: "",
    endMonth: "",
    endYear: "",
    current: false,
  },
  toForm: (item) => ({
    company: item.company,
    title: item.title,
    responsibilities: item.responsibilities,
    startMonth: item.start_date.slice(5, 7),
    startYear: item.start_date.slice(0, 4),
    endMonth: item.end_date?.slice(5, 7) ?? "",
    endYear: item.end_date?.slice(0, 4) ?? "",
    current: !item.end_date,
  }),
  check,
  toBody: (form) => ({
    company: form.company,
    title: form.title,
    responsibilities: form.responsibilities,
    start_date: `${form.startYear}-${form.startMonth}-01`,
    end_date: form.current ? null : `${form.endYear}-${form.endMonth}-01`,
  }),
  nameOf: (item) => `${item.title}, ${item.company}`,
  Fields,
  Summary,
};

export default function WorkSection() {
  return <ItemSection config={config} items={useBackground().background.work} />;
}