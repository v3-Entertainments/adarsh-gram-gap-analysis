import { statusLabel } from "@/lib/score";

const COLORS: Record<string, string> = {
  green: "bg-green-100 text-green-700",
  blue: "bg-blue-100 text-blue-700",
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
};

export default function ScoreBadge({ score }: { score: number }) {
  const s = statusLabel(score);
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${COLORS[s.color]}`}>
      {s.label}
    </span>
  );
}
