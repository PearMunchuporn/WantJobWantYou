import { connection } from "next/server";

type Terms = {
  version: string;
  sections: { title: string; text: string }[];
};

const AUTH_URL = process.env.AUTH_URL ?? "http://127.0.0.1:8012";

async function getTerms(): Promise<Terms | null> {
  try {
    const response = await fetch(`${AUTH_URL}/auth/terms/text`, { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export default async function TermsPage() {
  await connection();
  const terms = await getTerms();

  return (
    <main className="mx-auto max-w-[700px] px-4 py-16">
      <h1 className="text-3xl">Terms &amp; Conditions</h1>
      {terms ? (
        <>
          <p className="mt-2 text-[15px]">Last updated: {terms.version}</p>
          {terms.sections.map((section) => (
            <section key={section.title} className="mt-6">
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <p className="mt-1">{section.text}</p>
            </section>
          ))}
        </>
      ) : (
        <p className="mt-6">The Terms are not available right now. Please try again.</p>
      )}
    </main>
  );
}