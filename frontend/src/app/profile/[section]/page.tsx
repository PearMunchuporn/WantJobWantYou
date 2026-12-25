import { notFound } from "next/navigation";
import SectionContent from "@/components/background/SectionContent";
import { SECTIONS } from "@/lib/background";

export default async function ProfileSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const found = SECTIONS.find((item) => item.key === section);
  if (!found) notFound();
  return (
    <main className="grid max-w-[960px] content-start gap-4 px-4 py-8 md:px-10">
      <h1 className="text-3xl">{found.title}</h1>
      <SectionContent section={found.key} />
    </main>
  );
}