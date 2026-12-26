"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SECTIONS } from "@/lib/background";
import { clearFlow, getFlow } from "@/lib/flow";
import { clearUnsaved, hasUnsaved } from "@/lib/unsaved";
import { useBackground } from "./BackgroundProvider";
import { UNSAVED, useConfirm } from "./ConfirmProvider";
import { LinkButton } from "./Fields";
import { SectionLinks } from "./Sidebar";

const bigButton = "flex min-h-12 items-center rounded-lg bg-navy px-10 text-xl text-white";

export default function BackgroundStep({ children }: { children: React.ReactNode }) {
  const { background } = useBackground();
  const confirm = useConfirm();
  const router = useRouter();
  const pathname = usePathname();
  const index = SECTIONS.findIndex((section) => pathname.endsWith(section.key));
  const next = SECTIONS[index + 1];
  const added = Object.values(background).some((value) => (Array.isArray(value) ? value.length > 0 : value));

  async function finish() {
    if (hasUnsaved() && !(await confirm(UNSAVED))) return;
    clearUnsaved();
    const page = getFlow().next ?? `/?background=${added ? "saved" : "later"}`;
    clearFlow();
    router.push(page);
  }

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-11">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl">Add your background</h1>
          <p className="mt-1 text-[15px] text-neutral-600">Optional. You can add or change everything later in Edit profile.</p>
        </div>
        <button type="button" aria-label="Close" onClick={finish} className="size-11 text-3xl leading-none">
          ×
        </button>
      </div>
         <div className="grid items-start gap-4 rounded-[18px] bg-brand px-3 pt-6 pb-7 sm:px-9 md:grid-cols-[300px_minmax(0,1fr)]">
        <nav aria-label="Background sections" className="flex overflow-x-auto rounded-lg bg-white md:block">
          <SectionLinks base="/background" />
        </nav>
        <div className="grid min-w-0 gap-4">
          {children}
          <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3">
            {next && <LinkButton onClick={finish}>{added ? "Finish now" : "Skip for now"}</LinkButton>}
            {next ? (
              <Link href={`/background/${next.key}`} className={bigButton}>
                Next
              </Link>
            ) : (
              <button type="button" onClick={finish} className={bigButton}>
                {added ? "Finish" : "Skip for now"}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}