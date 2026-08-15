import { ShieldCheck, CheckCircle2, CircleDashed, HelpCircle } from "lucide-react";
import type { ConfidenceLevel } from "@/lib/types";
import { CONFIDENCE_LABEL } from "@/lib/types";
import clsx from "clsx";

const CONFIG: Record<
  ConfidenceLevel,
  { icon: typeof ShieldCheck; textClass: string; bgClass: string; borderClass: string }
> = {
  verified: {
    icon: ShieldCheck,
    textClass: "text-tier-verified",
    bgClass: "bg-tier-verified/10",
    borderClass: "border-tier-verified/30",
  },
  high_confidence: {
    icon: CheckCircle2,
    textClass: "text-tier-high",
    bgClass: "bg-tier-high/10",
    borderClass: "border-tier-high/30",
  },
  estimated: {
    icon: CircleDashed,
    textClass: "text-tier-estimated",
    bgClass: "bg-tier-estimated/10",
    borderClass: "border-tier-estimated/30",
  },
  unknown: {
    icon: HelpCircle,
    textClass: "text-tier-unknown",
    bgClass: "bg-tier-unknown/10",
    borderClass: "border-tier-unknown/30",
  },
};

export default function ConfidenceBadge({ level }: { level: ConfidenceLevel }) {
  const { icon: Icon, textClass, bgClass, borderClass } = CONFIG[level];
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-mono font-medium",
        textClass,
        bgClass,
        borderClass
      )}
    >
      <Icon className="w-3.5 h-3.5" />
      {CONFIDENCE_LABEL[level]}
    </span>
  );
}
