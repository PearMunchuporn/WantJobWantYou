

export default function DemoNotice() {
  if (process.env.DEMO_NOTICE !== "true") return null;

  return (
    <div role="note" className="w-full bg-navy px-4 py-2 text-center text-sm font-medium text-white text-xl">
      Demo project for a portfolio. This is not a real job site. Please don&apos;t enter real personal data.
    </div>
  );
}