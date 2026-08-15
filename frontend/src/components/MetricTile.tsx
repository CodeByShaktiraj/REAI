export default function MetricTile({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="bg-canvas border border-border-subtle rounded-md px-3 py-2.5">
      <p className="text-[10px] uppercase tracking-wider text-ink-muted mb-1">{label}</p>
      <p className="font-mono text-sm text-ink-primary">{value}</p>
    </div>
  );
}
