import { useState } from "react";
import { Download, Link2, Check, Loader2 } from "lucide-react";
import { downloadExport, useEnableShare, useDisableShare } from "@/hooks/useScans";
import type { ScanReport } from "@/lib/types";

export default function ReportActions({ scan }: { scan: ScanReport }) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const enableShare = useEnableShare(scan._id);
  const disableShare = useDisableShare(scan._id);

  const shareToken = scan.shareToken;

  const handleExport = async (format: "json" | "csv" | "pdf") => {
    setDownloading(format);
    try {
      await downloadExport(scan._id, format);
    } finally {
      setDownloading(null);
    }
  };

  const handleShareClick = async () => {
    if (shareToken) {
      const url = `${window.location.origin}/shared/${shareToken}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      await enableShare.mutateAsync();
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {(["json", "csv", "pdf"] as const).map((format) => (
        <button
          key={format}
          onClick={() => handleExport(format)}
          disabled={downloading === format}
          className="flex items-center justify-center gap-1.5 text-xs font-mono text-ink-secondary border border-border rounded-md px-2 sm:px-2.5 py-1.5 hover:border-signal/40 hover:text-ink-primary transition-colors disabled:opacity-50"
        >
          {downloading === format ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">{format.toUpperCase()}</span>
          <span className="sm:hidden">{format.toUpperCase()}</span>
        </button>
      ))}

      <button
        onClick={handleShareClick}
        disabled={enableShare.isPending}
        className="flex items-center justify-center gap-1.5 text-xs font-mono text-ink-secondary border border-border rounded-md px-2 sm:px-2.5 py-1.5 hover:border-signal/40 hover:text-ink-primary transition-colors disabled:opacity-50"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-tier-verified" /> : <Link2 className="w-3.5 h-3.5" />}
        <span className="hidden sm:inline">{shareToken ? (copied ? "Copied" : "Copy link") : "Get shareable link"}</span>
        <span className="sm:hidden">{shareToken ? (copied ? "Copied" : "Link") : "Share"}</span>
      </button>

      {shareToken && (
        <button
          onClick={() => disableShare.mutate()}
          disabled={disableShare.isPending}
          className="text-xs font-mono text-ink-muted hover:text-red-400 transition-colors px-1"
        >
          Revoke
        </button>
      )}
    </div>
  );
}
