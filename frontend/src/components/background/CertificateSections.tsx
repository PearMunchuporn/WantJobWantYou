"use client";

import { Field, TwoColumns } from "@/components/FormCard";
import type { Certificate, Topic } from "@/lib/background";
import { useBackground } from "./BackgroundProvider";
import ItemSection, { type FieldsProps, type SectionConfig } from "./ItemSection";

type Form = { name: string; organization: string };

function Fields({ form, set }: FieldsProps<Certificate, Form>) {
  return (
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
  );
}

function Summary({ item }: { item: Certificate }) {
  return (
    <>
      <h3 className="text-base font-semibold">{item.name}</h3>
      <p>{item.organization}</p>
    </>
  );
}

function check(form: Form) {
  if (!form.name.trim()) return "Please enter the certificate name.";
  if (!form.organization.trim()) return "Please enter the organization.";
  return "";
}

function topicConfig(topic: Topic, title: string, addLabel: string): SectionConfig<Certificate, Form> {
  return {
    path: "certificates",
    title,
    addLabel,
    max: 10,
    fileLabel: "Certificate file (optional)",
    empty: { name: "", organization: "" },
    toForm: (item) => ({ name: item.name, organization: item.organization }),
    check,
    toBody: (form) => ({ topic, ...form }),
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