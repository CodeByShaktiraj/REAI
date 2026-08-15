import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ScanLine, ArrowRight, Clock, Search, Star } from "lucide-react";
import { useSubmitScan, useScanList, useToggleFavorite } from "@/hooks/useScans";
import StatusPill from "@/components/StatusPill";

export default function DashboardPage() {
  const [url, setUrl] = useState("");
  const [search, setSearch] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const submit = useSubmitScan();
  const { data: scans, isLoading } = useScanList({ q: search || undefined, favorites: favoritesOnly || undefined });
  const toggleFavorite = useToggleFavorite();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await submit.mutateAsync(url);
    navigate(`/scans/${result.id}`);
  };

  return (
    <div className="space-y-8 md:space-y-12">
      <section>
        <div className="flex items-center gap-2 text-signal text-xs font-mono uppercase tracking-widest mb-3">
          <ScanLine className="w-3.5 h-3.5" />
          New scan
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-3xl font-display font-semibold mb-2">
          Reverse-engineer a website's stack
        </h1>
        <p className="text-ink-secondary text-xs sm:text-sm mb-6 max-w-xl">
          Enter a public URL. REAI crawls only what's already served to any browser and
          reports its findings with confidence scores and cited evidence.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-xl">
          <input
            type="url"
            required
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 bg-surface border border-border rounded-md px-3 sm:px-4 py-2.5 text-sm font-mono focus:border-signal outline-none placeholder:text-ink-muted w-full"
          />
          <button
            type="submit"
            disabled={submit.isPending}
            className="flex items-center justify-center gap-2 bg-signal text-canvas font-semibold text-sm rounded-md px-4 sm:px-5 py-2.5 hover:bg-signal-glow transition-colors disabled:opacity-50 shrink-0"
          >
            {submit.isPending ? "Submitting..." : "Analyze"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
        {submit.isError && (
          <p className="text-tier-estimated text-xs mt-2">
            Couldn't submit that URL. Check it's a valid http(s) address, and that you have
            scan credits remaining.
          </p>
        )}
      </section>

      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 text-ink-secondary text-xs font-mono uppercase tracking-widest">
            <Clock className="w-3.5 h-3.5" />
            Scan history
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by URL..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-surface border border-border rounded-md pl-8 pr-3 py-1.5 text-xs font-mono focus:border-signal outline-none w-full sm:w-48"
              />
            </div>
            <button
              onClick={() => setFavoritesOnly((f) => !f)}
              className={`flex items-center justify-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-md border transition-colors w-full sm:w-auto ${
                favoritesOnly
                  ? "border-signal/40 text-signal bg-signal/10"
                  : "border-border text-ink-secondary hover:text-ink-primary"
              }`}
            >
              <Star className="w-3.5 h-3.5" fill={favoritesOnly ? "currentColor" : "none"} />
              <span className="sm:inline">Favorites</span>
            </button>
          </div>
        </div>

        {isLoading && <p className="text-ink-muted text-sm">Loading...</p>}
        {!isLoading && scans?.length === 0 && (
          <p className="text-ink-muted text-sm">
            {search || favoritesOnly ? "No scans match that filter." : "No scans yet — submit a URL above to start."}
          </p>
        )}

        <div className="space-y-2">
          {scans?.map((scan) => (
            <div
              key={scan._id}
              className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 sm:px-4 py-3 hover:border-signal/30 transition-colors"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite.mutate({ scanId: scan._id, isFavorite: !scan.isFavorite });
                }}
                className="shrink-0 text-ink-muted hover:text-signal transition-colors"
              >
                <Star className="w-4 h-4" fill={scan.isFavorite ? "currentColor" : "none"} />
              </button>
              <button
                onClick={() => navigate(`/scans/${scan._id}`)}
                className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 min-w-0 text-left"
              >
                <span className="font-mono text-xs sm:text-sm text-ink-primary truncate w-full sm:w-auto">{scan.url}</span>
                <StatusPill status={scan.status} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
