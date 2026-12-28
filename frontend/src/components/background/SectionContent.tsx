"use client";

import type { SectionKey } from "@/lib/background";
import AddressForm from "./AddressForm";
import CertificateSections from "./CertificateSections";
import EducationSection from "./EducationSection";
import LanguageSections from "./LanguageSections";
import { EmailForm, NameForm, PhoneForm } from "./PersonalForms";
import WorkSection from "./WorkSection";
import PictureForm from "./PictureForm";

export default function SectionContent({ section }: { section: SectionKey }) {
  if (section === "work") return <WorkSection />;
  if (section === "education") return <EducationSection />;
  if (section === "certificates") return <CertificateSections />;
  if (section === "languages") return <LanguageSections />;
  return (
    <>
      <PictureForm />
      <NameForm />
      <EmailForm />
      <PhoneForm />
      <AddressForm />
    </>
  );
}
