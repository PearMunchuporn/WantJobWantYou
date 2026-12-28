"use client";

import { Field, TwoColumns } from "@/components/FormCard";
import { monthYear, today, type Work } from "@/lib/background";
import { workEmailError, workKey } from "@/lib/workEmail";
import { useBackground } from "./BackgroundProvider";
import { CheckField, MonthYearField, TextArea } from "./Fields";
import ItemSection, { type FieldsProps, type SectionConfig } from "./ItemSection";
import { WorkEmailBadge, WorkEmailForm } from "./WorkEmail";

type Form = {
  company: string;
  title: string;
  workEmail: string;
  verifiedKey: string;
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
      <Field
        id="work_email"
        label="Work email (optional)"
        type="email"
        maxLength={254}
        placeholder="name@company.com"
        value={form.workEmail}
        onValue={(workEmail) => set({ workEmail })}
      >
        <p className="mt-1 text-sm text-neutral-600">
          We send a 6-digit code to this email after you save. Gmail, Hotmail, Outlook and other free emails cannot be
          used. No access to it any more? Leave this empty.
        </p>
        {form.verifiedKey && form.verifiedKey !== workKey(form.company, form.workEmail) && (
          <p role="status" className="mt-1 font-medium text-danger">
            You changed the company or work email, so it is not verified any more after you save.
          </p>
        )}
      </Field>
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
      <WorkEmailBadge item={item} />
    </>
  );
}

function check(form: Form) {
  const start = `${form.startYear}-${form.startMonth}-01`;
  const end = `${form.endYear}-${form.endMonth}-01`;
  if (!form.company.trim()) return "Please enter the company.";
  if (!form.title.trim()) return "Please enter your job title.";
  if (workEmailError(form.workEmail)) return workEmailError(form.workEmail);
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
    workEmail: "",
    verifiedKey: "",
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
    workEmail: item.work_email,
    verifiedKey: item.work_email_verified ? workKey(item.company, item.work_email) : "",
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
    work_email: form.workEmail,
    responsibilities: form.responsibilities,
    start_date: `${form.startYear}-${form.startMonth}-01`,
    end_date: form.current ? null : `${form.endYear}-${form.endMonth}-01`,
  }),
  nameOf: (item) => `${item.title}, ${item.company}`,
  Fields,
  Summary,
  code: {
    isNeeded: (item) => item.work_email !== "" && !item.work_email_verified,
    isNew: (item, before) => workKey(item.company, item.work_email) !== workKey(before.company, before.work_email),
    Form: WorkEmailForm,
  },
};

export default function WorkSection() {
  return <ItemSection config={config} items={useBackground().background.work} />;
}