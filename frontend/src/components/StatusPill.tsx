import clsx from "clsx";
import type { ScanStatus } from "@/lib/types";

const CONFIG: Record<ScanStatus, { label: string; className: string }> = {
  queued: { label: "Queued", className: "text-ink-muted bg-ink-muted/10" },
  crawling: { label: "Crawling", className: "text-tier-high bg-tier-high/10 animate-pulse" },
  analyzing: {
    label: "Analyzing",
    className: "text-tier-estimated bg-tier-estimated/10 animate-pulse",
  },
  completed: { label: "Completed", className: "text-tier-verified bg-tier-verified/10" },
  failed: { label: "Failed", className: "text-red-400 bg-red-400/10" },
};

export default function StatusPill({ status }: { status: ScanStatus }) {
  const { label, className } = CONFIG[status];
  return (
    <span
      className={clsx(
        "text-xs font-mono font-medium px-2.5 py-1 rounded-full shrink-0",
        className
      )}
    >
      {label}
    </span>
  );
}
