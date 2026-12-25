import { HomeSidebar } from "@/components/background/Sidebar";

const NOTICES: Record<string, string> = {
  saved: "Your background is saved. You can change it any time in Edit profile.",
  later: "You can add your background any time in Edit profile.",
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ background?: string }> }) {
  const { background = "" } = await searchParams;
  return (
    <HomeSidebar>
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        {NOTICES[background] && (
          <p role="status" className="mb-4 font-semibold text-navy">
            {NOTICES[background]}
          </p>
        )}
        <h1 className="text-2xl">Latest Jobs Posted</h1>
        <p className="mt-4">The job list comes in the next step.</p>
      </main>
    </HomeSidebar>
  );
}