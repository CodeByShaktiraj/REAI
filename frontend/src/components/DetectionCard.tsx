import { motion } from "framer-motion";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Detection } from "@/lib/types";
import ConfidenceBadge from "@/components/ConfidenceBadge";

const CATEGORY_LABEL: Record<string, string> = {
  frontend_framework: "Frontend",
  backend_framework: "Backend",
  hosting_provider: "Hosting",
  cdn: "CDN",
  database: "Database",
  third_party: "Third-Party",
  cms: "CMS",
};

export default function DetectionCard({ detection }: { detection: Detection }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-border bg-surface hover:border-signal/30 transition-colors">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted w-24 shrink-0">
            {CATEGORY_LABEL[detection.category] ?? detection.category}
          </span>
          <span className="font-display font-semibold text-sm">{detection.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <ConfidenceBadge level={detection.confidence} />
          <ChevronDown
            className={`w-4 h-4 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          transition={{ duration: 0.18 }}
          className="overflow-hidden"
        >
          <div className="px-4 pb-4 pt-1 border-t border-border-subtle space-y-3">
            {detection.aiExplanation && (
              <p className="text-sm text-ink-secondary leading-relaxed">
                {detection.aiExplanation}
              </p>
            )}
            <div className="space-y-1.5">
              {detection.evidence.map((e) => (
                <div
                  key={e.signal}
                  className="text-xs font-mono bg-canvas rounded px-3 py-2 border border-border-subtle"
                >
                  <span className="text-signal">{e.source}</span>
                  <span className="text-ink-muted"> — </span>
                  <span className="text-ink-secondary">{e.description}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
