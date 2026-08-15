import { useParams } from "react-router-dom";
import { Loader2, Globe, Clock3, ShieldCheck, Search, Network, Gauge, Accessibility, Star } from "lucide-react";
import { useScan, useToggleFavorite } from "@/hooks/useScans";
import StatusPill from "@/components/StatusPill";
import DetectionCard from "@/components/DetectionCard";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";
import CheckRow from "@/components/CheckRow";
import ScoreBadge from "@/components/ScoreBadge";
import MetricTile from "@/components/MetricTile";
import ReportActions from "@/components/ReportActions";

export default function ScanReportPage() {
  const { id } = useParams<{ id: string }>();
  const { data: scan, isLoading } = useScan(id);
  const toggleFavorite = useToggleFavorite();

  if (isLoading || !scan) {
    return (
      <div className="flex items-center gap-2 text-ink-muted text-sm mt-16 justify-center">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading report...
      </div>
    );
  }

  const inProgress = scan.status === "queued" || scan.status === "crawling" || scan.status === "analyzing";

  return (
    <div className="space-y-8 md:space-y-10">
      <header className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div className="w-full min-w-0">
          <div className="flex items-center gap-2 text-ink-secondary text-xs font-mono mb-2 overflow-hidden">
            <Globe className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{scan.crawl?.finalUrl ?? scan.url}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-semibold break-words">{scan.url}</h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => toggleFavorite.mutate({ scanId: scan._id, isFavorite: !scan.isFavorite })}
            className="text-ink-muted hover:text-signal transition-colors"
          >
            <Star className="w-4 h-4" fill={scan.isFavorite ? "currentColor" : "none"} />
          </button>
          <StatusPill status={scan.status} />
        </div>
      </header>

      {scan.status === "completed" && <ReportActions scan={scan} />}

      {inProgress && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-ink-secondary text-sm bg-surface border border-border rounded-lg px-4 py-3">
          <Loader2 className="w-4 h-4 animate-spin text-signal shrink-0" />
          <span className="text-xs sm:text-sm">
            {scan.status === "queued" && "Waiting in queue..."}
            {scan.status === "crawling" && "Crawling publicly served pages, headers, and assets..."}
            {scan.status === "analyzing" && "Running technology detection and AI explanations..."}
          </span>
        </div>
      )}

      {scan.status === "failed" && (
        <div className="text-red-400 text-sm bg-red-400/5 border border-red-400/20 rounded-lg px-4 py-3">
          Scan failed{scan.error ? `: ${scan.error}` : "."}
        </div>
      )}

      {scan.status === "completed" && (
        <>
          {scan.crawl?.timingMs !== undefined && (
            <div className="flex items-center gap-1.5 text-ink-muted text-xs font-mono overflow-x-auto">
              <Clock3 className="w-3.5 h-3.5 shrink-0" /> Crawled in {scan.crawl.timingMs}ms · HTTP{" "}
              {scan.crawl.statusCode}
            </div>
          )}

          <section>
            <h2 className="text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
              Detected technologies
            </h2>
            {scan.detections.length === 0 ? (
              <p className="text-ink-muted text-sm">
                No confident detections. The site may use non-standard tooling or block
                automated crawling.
              </p>
            ) : (
              <div className="space-y-2">
                {scan.detections.map((d) => (
                  <DetectionCard key={`${d.category}-${d.name}`} detection={d} />
                ))}
              </div>
            )}
          </section>

          {scan.architecture && (
            <section>
              <h2 className="text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
                Inferred architecture
              </h2>
              <ArchitectureDiagram architecture={scan.architecture} />
            </section>
          )}

          {scan.security && (
            <section>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 mb-3">
                <h2 className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Security
                </h2>
                <div className="shrink-0">
                  <ScoreBadge score={scan.security.score} />
                </div>
              </div>
              <div className="bg-surface border border-border rounded-lg px-3 sm:px-4 divide-y divide-border-subtle overflow-x-auto">
                {scan.security.checks.map((c) => (
                  <CheckRow key={c.id} label={c.label} status={c.status} detail={c.detail} />
                ))}
              </div>
            </section>
          )}

          {scan.seo && (
            <section>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 mb-3">
                <h2 className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary">
                  <Search className="w-3.5 h-3.5 shrink-0" /> SEO
                </h2>
                <div className="shrink-0">
                  <ScoreBadge score={scan.seo.score} />
                </div>
              </div>
              <div className="bg-surface border border-border rounded-lg px-3 sm:px-4 divide-y divide-border-subtle overflow-x-auto">
                {scan.seo.checks.map((c) => (
                  <CheckRow key={c.id} label={c.label} status={c.status} detail={c.detail} />
                ))}
              </div>
            </section>
          )}

          {scan.performance && (
            <section>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 mb-3">
                <h2 className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary">
                  <Gauge className="w-3.5 h-3.5 shrink-0" /> Performance
                </h2>
                <div className="shrink-0">
                  <ScoreBadge score={scan.performance.score} />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-3">
                <MetricTile label="FCP" value={fmtMs(scan.performance.metrics.firstContentfulPaintMs)} />
                <MetricTile label="LCP" value={fmtMs(scan.performance.metrics.largestContentfulPaintMs)} />
                <MetricTile label="CLS" value={scan.performance.metrics.cumulativeLayoutShift?.toFixed(3)} />
                <MetricTile label="TTI" value={fmtMs(scan.performance.metrics.timeToInteractiveMs)} />
                <MetricTile label="TBT" value={fmtMs(scan.performance.metrics.totalBlockingTimeMs)} />
                <MetricTile label="Speed Index" value={fmtMs(scan.performance.metrics.speedIndexMs)} />
              </div>
            </section>
          )}

          {scan.accessibility && (
            <section>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 mb-3">
                <h2 className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary">
                  <Accessibility className="w-3.5 h-3.5 shrink-0" /> Accessibility
                </h2>
                <div className="shrink-0">
                  <ScoreBadge score={scan.accessibility.score} />
                </div>
              </div>
              <div className="bg-surface border border-border rounded-lg px-3 sm:px-4 divide-y divide-border-subtle overflow-x-auto">
                {scan.accessibility.audits.map((a) => (
                  <CheckRow
                    key={a.id}
                    label={a.title}
                    status={a.score === null ? "not_applicable" : a.score >= 0.9 ? "pass" : a.score >= 0.5 ? "warn" : "fail"}
                    detail={a.displayValue ?? (a.score === null ? "Not applicable to this page." : `${Math.round(a.score * 100)}/100`)}
                  />
                ))}
              </div>
            </section>
          )}

          {scan.dns && (
            <section>
              <h2 className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
                <Network className="w-3.5 h-3.5 shrink-0" /> DNS
              </h2>
              <div className="bg-surface border border-border rounded-lg p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-xs font-mono">
                <DnsField label="A" values={scan.dns.a} />
                <DnsField label="AAAA" values={scan.dns.aaaa} />
                <DnsField label="CNAME" values={scan.dns.cname} />
                <DnsField label="NS" values={scan.dns.ns} />
                <DnsField
                  label="MX"
                  values={scan.dns.mx.map((m) => `${m.exchange} (${m.priority})`)}
                />
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function fmtMs(value?: number): string | undefined {
  if (value === undefined) return undefined;
  return value >= 1000 ? `${(value / 1000).toFixed(2)}s` : `${Math.round(value)}ms`;
}

function DnsField({ label, values }: { label: string; values: string[] }) {
  if (values.length === 0) return null;
  return (
    <div>
      <p className="text-ink-muted uppercase tracking-wider text-[10px] mb-1">{label}</p>
      {values.map((v) => (
        <p key={v} className="text-ink-secondary break-all">
          {v}
        </p>
      ))}
    </div>
  );
}
