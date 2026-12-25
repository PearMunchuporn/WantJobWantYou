const SECTIONS = [
  {
    title: "What we store",
    text: "We will store yoursonal information includings your address, email, password in a hashed form, your fullname, phone number, the resumes you upload, your work experience, your resume scores and your job applications.",
  },
  {
    title: "Why we store it",
    text: "To log you in, to compare your resume with a job, and to send your application to the company you choose.",
  },
  {
    title: "Who can see it",
    text: "You, and the companies you apply to. A company sees your information only after you apply for its job.",
  },
  {
    title: "Emails",
    text: "We send you codes to verify your email or reset your password, and a message when you apply for a job.",
  },
  {
    title: "Cookies",
    text: "We use cookies only to keep you logged in.",
  },
  {
    title: "Your information",
    text: "Please use your own, correct information when you register and apply.",
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-[700px] px-4 py-16">
      <h1 className="text-3xl">Terms &amp; Conditions</h1>
      <p className="mt-2 text-[15px]">Last updated: 25 December 2026</p>
      {SECTIONS.map((section) => (
        <section key={section.title} className="mt-6">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          <p className="mt-1">{section.text}</p>
        </section>
      ))}
    </main>
  );
}