export default function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80 ? "text-tier-verified" : score >= 50 ? "text-tier-estimated" : "text-red-400";
  return (
    <span className={`font-display font-semibold text-2xl ${color}`}>
      {score}
      <span className="text-ink-muted text-sm font-body font-normal">/100</span>
    </span>
  );
}
