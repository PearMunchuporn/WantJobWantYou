import { lines, type JobDetail } from "@/lib/applications";

const heading = "mt-7 mb-1.5 text-[19px] font-semibold first:mt-0";

function Bullets({ title, text }: { title: string; text: string }) {
  const items = lines(text);
  if (items.length === 0) return null;
  return (
    <>
      <h2 className={heading}>{title}</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

export default function JobText({ job }: { job: JobDetail }) {
  return (
    <article className="max-w-[68ch] min-w-0 break-words">
      <h2 className={heading}>About the role</h2>
      <p className="font-normal">{job.description}</p>
      <Bullets title="Responsibilities" text={job.responsibilities} />
      <Bullets title="Requirements" text={job.requirements} />
      <Bullets title="Nice to have" text={job.nice_to_have} />
      <Bullets title="Benefits" text={job.benefits} />
      <h2 className={heading}>About {job.company.name}</h2>
      <p>{job.company.about}</p>
      <p>{job.company.location}</p>
    </article>
  );
}