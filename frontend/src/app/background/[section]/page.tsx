import { notFound } from "next/navigation";
import SectionContent from "@/components/background/SectionContent";
import { SECTIONS } from "@/lib/background";

export default async function BackgroundSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const found = SECTIONS.find((item) => item.key === section);
  if (!found) notFound();
  return <SectionContent section={found.key} />;
}