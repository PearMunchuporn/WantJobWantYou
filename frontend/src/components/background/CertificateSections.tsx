"use client";

import { Field, TwoColumns } from "@/components/FormCard";
import { monthYear, today, type Certificate, type Topic } from "@/lib/background";
import { useBackground } from "./BackgroundProvider";
import { MonthYearField } from "./Fields";
import ItemSection, { type FieldsProps, type SectionConfig } from "./ItemSection";

type Form = { name: string; organization: string; month: string; year: string };

function Fields({ form, set }: FieldsProps<Certificate, Form>) {
  return (
    <>
      <TwoColumns>
        <Field id="certificate_name" label="Certificate name" maxLength={150} value={form.name} onValue={(name) => set({ name })} />
        <Field
          id="organization"
          label="Organization"
          maxLength={150}
          value={form.organization}
          onValue={(organization) => set({ organization })}
        />
      </TwoColumns>
      <TwoColumns>
        <MonthYearField
          label="Issued"
          month={form.month}
          year={form.year}
          onMonth={(month) => set({ month })}
          onYear={(year) => set({ year })}
        />
      </TwoColumns>
    </>
  );
}

function Summary({ item }: { item: Certificate }) {
  return (
    <>
      <h3 className="text-base font-semibold">{item.name}</h3>
      <p>{item.organization}</p>
      <p className="text-sm text-neutral-600">
        {item.issue_date ? `Issued ${monthYear(item.issue_date)}` : "Issue date not added yet"}
      </p>
    </>
  );
}

function check(form: Form) {
  if (!form.name.trim()) return "Please enter the certificate name.";
  if (!form.organization.trim()) return "Please enter the organization.";
  if (!form.month || !form.year) return "Please choose the issue month and year.";
  if (`${form.year}-${form.month}` > today().slice(0, 7)) return "The issue date is in the future.";
  return "";
}

function topicConfig(topic: Topic, title: string, addLabel: string): SectionConfig<Certificate, Form> {
  return {
    path: "certificates",
    title,
    addLabel,
    max: 10,
    fileLabel: "Certificate file (optional)",
    empty: { name: "", organization: "", month: "", year: "" },
    toForm: (item) => ({
      name: item.name,
      organization: item.organization,
      month: item.issue_date?.slice(5, 7) ?? "",
      year: item.issue_date?.slice(0, 4) ?? "",
    }),
    check,
    toBody: (form) => ({
      topic,
      name: form.name,
      organization: form.organization,
      issue_date: `${form.year}-${form.month}-01`,
    }),
    nameOf: (item) => item.name,
    Fields,
    Summary,
  };
}

const TOPICS = [
  { topic: "professional", config: topicConfig("professional", "Professional certificates", "Add professional certificate") },
  { topic: "training", config: topicConfig("training", "Training certificates", "Add training certificate") },
  { topic: "skill", config: topicConfig("skill", "Skill certificates", "Add skill certificate") },
];

export default function CertificateSections() {
  const { certificates } = useBackground().background;
  return TOPICS.map(({ topic, config }) => (
    <ItemSection key={topic} config={config} items={certificates.filter((item) => item.topic === topic)} />
  ));
}