import { Link } from "react-router-dom";
import { ScanSearch, ShieldCheck, GitBranch } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="mt-6 md:mt-12 max-w-2xl mx-auto md:mx-0 px-0 md:px-0">
      <div className="flex items-center gap-2 text-signal text-xs font-mono uppercase tracking-widest mb-4">
        <ScanSearch className="w-3.5 h-3.5" /> Passive architecture analysis
      </div>
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold leading-tight mb-4">
        See how any website is built — from what it already tells you.
      </h1>
      <p className="text-ink-secondary text-sm sm:text-base mb-8 leading-relaxed">
        REAI reads the HTML, headers, certificates, and public assets a site already serves
        to every visitor, then reports its technology stack, hosting, and architecture with
        confidence scores and cited evidence. Nothing is guessed without a signal to back it.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-12">
        <Link
          to="/register"
          className="bg-signal text-canvas font-semibold text-sm rounded-md px-5 py-2.5 hover:bg-signal-glow transition-colors text-center sm:text-left"
        >
          Get started
        </Link>
        <Link
          to="/login"
          className="border border-border text-ink-primary font-medium text-sm rounded-md px-5 py-2.5 hover:border-signal/40 transition-colors text-center sm:text-left"
        >
          Sign in
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div className="flex items-start gap-2.5 bg-surface border border-border rounded-lg p-4">
          <ShieldCheck className="w-4 h-4 text-signal shrink-0 mt-0.5" />
          <p className="text-ink-secondary">
            Only publicly served resources — no login bypass, no exploitation, ever.
          </p>
        </div>
        <div className="flex items-start gap-2.5 bg-surface border border-border rounded-lg p-4">
          <GitBranch className="w-4 h-4 text-signal shrink-0 mt-0.5" />
          <p className="text-ink-secondary">
            Every finding cites its evidence and is tagged verified, high-confidence,
            estimated, or unknown.
          </p>
        </div>
      </div>
    </div>
  );
}
