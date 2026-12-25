import { statusLabel } from "@/lib/applications";

const COLORS: Record<string, string> = {
  Submitted: "bg-[#80fbee]",
  Viewed: "bg-[#bda2ff]",
  Withdrawn: "bg-neutral-200",
};

export default function StatusBadge({ status }: { status: string }) {
  const label = statusLabel(status);
  return <span className={`inline-block rounded-md px-3 py-1 text-sm font-semibold ${COLORS[label]}`}>{label}</span>;
}