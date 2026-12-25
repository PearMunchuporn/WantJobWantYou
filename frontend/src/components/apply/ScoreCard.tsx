import { scoreLevel, type AtsResult } from "@/lib/applications";

type SkillsProps = { title: string; names: string[]; color: string };

function Skills({ title, names, color }: SkillsProps) {
  if (names.length === 0) return null;
  return (
    <>
      <h3 className="mt-3.5 mb-1.5 text-[15px] font-semibold">{title}</h3>
      <ul className="flex flex-wrap gap-1.5">
        {names.map((name) => (
          <li key={name} className={`rounded px-2.5 py-0.5 text-sm ${color}`}>
            {name}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function ScoreCard({ result }: { result: AtsResult }) {
  const level = scoreLevel(result.score);
  const found = [...new Set([...result.required.matched, ...result.nice_to_have.matched])];
  return (
    <div role="status" className="my-3.5 rounded-[10px] bg-white p-4">
      <div className="flex items-center gap-4">
        <span className={`text-[52px] leading-none font-bold ${level.text}`}>{result.score}</span>
        <div>
          <p className="text-lg font-semibold">{level.label}</p>
          <p className="text-sm">ATS score out of 100</p>
        </div>
      </div>
      <div className="mt-3 mb-3.5 h-3 overflow-hidden rounded-full bg-neutral-200">
        <div className={`h-full ${level.bar}`} style={{ width: `${result.score}%` }} />
      </div>
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-b border-neutral-300 pb-3 text-[15px]">
        <dt>Skills (70% of the score)</dt>
        <dd className="text-right font-semibold">{result.skill_score}</dd>
        <dt>Similar meaning (30%)</dt>
        <dd className="text-right font-semibold">{result.semantic_score}</dd>
      </dl>
      <Skills title="Found in your resume" names={found} color="bg-[#b4ef8c]" />
      <Skills title="Missing, required" names={result.required.missing} color="border border-danger text-danger" />
      <Skills title="Missing, nice to have" names={result.nice_to_have.missing} color="bg-neutral-200" />
      <Skills title="Maybe there, in other words" names={result.maybe} color="bg-neutral-200" />
      {result.maybe.length > 0 && (
        <p className="mt-2 text-sm text-neutral-700">If you have these skills, write their names in your resume.</p>
      )}
    </div>
  );
}