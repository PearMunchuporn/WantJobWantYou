

export default function DemoNotice() {
  if (process.env.DEMO_NOTICE !== "true") return null;

  return (
    <div role="note" className="w-full bg-navy px-4 py-2 text-center text-sm font-medium text-white text-lg">
      Demo project for a portfolio. This is not a real job site. Please don&apos;t enter real personal data. <br></br>  <hr></hr>
      The first visit can take 1 to 2 minutes while the free server wakes up. If the jobs don&apos;t show, please wait and refresh.
    </div>
  );
}