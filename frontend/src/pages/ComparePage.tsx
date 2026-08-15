import { useState } from "react";
import { GitCompareArrows, Loader2, Minus, Plus } from "lucide-react";
import { useScanList, useCompareScans } from "@/hooks/useScans";
import ScoreBadge from "@/components/ScoreBadge";

const METRIC_LABEL: Record<string, string> = {
  security: "Security",
  seo: "SEO",
  performance: "Performance",
  accessibility: "Accessibility",
};

export default function ComparePage() {
  const { data: scans } = useScanList();
  const completedScans = scans?.filter((s) => s.status === "completed") ?? [];

  const [idA, setIdA] = useState<string>("");
  const [idB, setIdB] = useState<string>("");

  const { data: comparison, isLoading, isError } = useCompareScans(idA || undefined, idB || undefined);

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 text-signal text-xs font-mono uppercase tracking-widest mb-3">
          <GitCompareArrows className="w-3.5 h-3.5" />
          Compare
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-semibold mb-2">Compare two websites</h1>
        <p className="text-ink-secondary text-xs sm:text-sm max-w-xl">
          Pick two completed scans to see shared and unique technologies, and how their
          security, SEO, performance, and accessibility scores stack up.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
        <ScanSelect label="Site A" value={idA} onChange={setIdA} options={completedScans} />
        <ScanSelect label="Site B" value={idB} onChange={setIdB} options={completedScans} />
      </div>

      {idA && idB && idA === idB && (
        <p className="text-tier-estimated text-sm">Pick two different scans to compare.</p>
      )}

      {isLoading && (
        <div className="flex items-center gap-2 text-ink-muted text-sm">
          <Loader2 className="w-4 h-4 animate-spin" /> Comparing...
        </div>
      )}

      {isError && <p className="text-red-400 text-sm">Couldn't load that comparison.</p>}

      {comparison && (
        <div className="space-y-8">
          <section>
            <h2 className="text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
              Scores
            </h2>
            <div className="bg-surface border border-border rounded-lg divide-y divide-border-subtle overflow-x-auto">
              <div className="grid grid-cols-3 gap-2 px-3 sm:px-4 py-2 text-xs font-mono text-ink-muted uppercase tracking-wider whitespace-nowrap">
                <span>Metric</span>
                <span className="text-center truncate">{truncateUrl(comparison.a.url)}</span>
                <span className="text-center truncate">{truncateUrl(comparison.b.url)}</span>
              </div>
              {comparison.scores.map((s) => (
                <div key={s.metric} className="grid grid-cols-3 gap-2 items-center px-3 sm:px-4 py-3 text-xs sm:text-sm">
                  <span className="font-medium">{METRIC_LABEL[s.metric]}</span>
                  <span className={`text-center ${s.winner === "a" ? "" : "opacity-60"}`}>
                    {s.scoreA !== null ? <ScoreBadge score={s.scoreA} /> : <Minus className="w-4 h-4 text-ink-muted mx-auto" />}
                  </span>
                  <span className={`text-center ${s.winner === "b" ? "" : "opacity-60"}`}>
                    {s.scoreB !== null ? <ScoreBadge score={s.scoreB} /> : <Minus className="w-4 h-4 text-ink-muted mx-auto" />}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 mb-3">
              <h2 className="text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary">
                Technologies
              </h2>
              <span className="text-xs font-mono text-ink-muted">
                {comparison.sharedTechnologyCount} shared · {comparison.uniqueToACount} only on A ·{" "}
                {comparison.uniqueToBCount} only on B
              </span>
            </div>
            <div className="bg-surface border border-border rounded-lg divide-y divide-border-subtle overflow-x-auto">
              {comparison.technologies.map((t) => (
                <div
                  key={`${t.category}-${t.name}`}
                  className="grid grid-cols-3 gap-2 items-center px-3 sm:px-4 py-2.5 text-xs sm:text-sm"
                >
                  <span className="font-mono text-[10px] text-ink-muted truncate">{t.category}</span>
                  <span className="font-medium truncate">{t.name}</span>
                  <span className="flex justify-end gap-2 shrink-0">
                    <PresenceMark present={t.inA} />
                    <PresenceMark present={t.inB} />
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function ScanSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { _id: string; url: string }[];
}) {
  return (
    <div>
      <label className="block text-xs font-mono text-ink-muted mb-1.5">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:border-signal outline-none"
      >
        <option value="">Select a completed scan...</option>
        {options.map((s) => (
          <option key={s._id} value={s._id}>
            {s.url}
          </option>
        ))}
      </select>
    </div>
  );
}

function PresenceMark({ present }: { present: boolean }) {
  return present ? (
    <Plus className="w-4 h-4 text-tier-verified" />
  ) : (
    <Minus className="w-4 h-4 text-ink-muted" />
  );
}

function truncateUrl(url: string): string {
  return url.replace(/^https?:\/\//, "");
}
