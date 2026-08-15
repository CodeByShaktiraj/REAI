import { CheckCircle2, AlertTriangle, XCircle, MinusCircle } from "lucide-react";
import type { CheckStatus } from "@/lib/types";

const CONFIG: Record<CheckStatus, { icon: typeof CheckCircle2; className: string }> = {
  pass: { icon: CheckCircle2, className: "text-tier-verified" },
  warn: { icon: AlertTriangle, className: "text-tier-estimated" },
  fail: { icon: XCircle, className: "text-red-400" },
  not_applicable: { icon: MinusCircle, className: "text-ink-muted" },
};

export default function CheckRow({
  label,
  status,
  detail,
}: {
  label: string;
  status: CheckStatus;
  detail: string;
}) {
  const { icon: Icon, className } = CONFIG[status];
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-border-subtle last:border-0">
      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${className}`} />
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink-primary">{label}</p>
        <p className="text-xs text-ink-secondary font-mono mt-0.5 break-words">{detail}</p>
      </div>
    </div>
  );
}
