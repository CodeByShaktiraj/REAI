import { useParams } from "react-router-dom";
import { Loader2, Globe } from "lucide-react";
import { useSharedScan } from "@/hooks/useScans";
import DetectionCard from "@/components/DetectionCard";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";

export default function SharedReportPage() {
  const { token } = useParams<{ token: string }>();
  const { data: scan, isLoading, isError } = useSharedScan(token);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-ink-muted text-sm mt-8 md:mt-16 justify-center">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading shared report...
      </div>
    );
  }

  if (isError || !scan) {
    return (
      <div className="text-center mt-8 md:mt-16 text-ink-secondary text-sm px-4">
        This shared link is invalid or has been revoked.
      </div>
    );
  }

  return (
    <div className="space-y-8 md:space-y-10">
      <header>
        <div className="flex items-center gap-2 text-ink-secondary text-xs font-mono mb-2">
          <Globe className="w-3.5 h-3.5" /> Shared report — read only
        </div>
        <h1 className="text-xl sm:text-2xl font-display font-semibold break-words">{scan.url}</h1>
      </header>

      <section>
        <h2 className="text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
          Detected technologies
        </h2>
        <div className="space-y-2">
          {scan.detections.map((d) => (
            <DetectionCard key={`${d.category}-${d.name}`} detection={d} />
          ))}
        </div>
      </section>

      {scan.architecture && (
        <section>
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
            Inferred architecture
          </h2>
          <ArchitectureDiagram architecture={scan.architecture} />
        </section>
      )}
    </div>
  );
}
