import { ShieldAlert, Server, Database, ListChecks, Users, ScanLine } from "lucide-react";
import { useAdminUsers, useAdminScans, useAdminQueueStats, useAdminHealth } from "@/hooks/useAdmin";
import StatusPill from "@/components/StatusPill";
import type { ScanStatus } from "@/lib/types";

export default function AdminPage() {
  const { data: users, isLoading: usersLoading } = useAdminUsers();
  const { data: scans, isLoading: scansLoading } = useAdminScans();
  const { data: queue } = useAdminQueueStats();
  const { data: health } = useAdminHealth();

  return (
    <div className="space-y-8 md:space-y-10">
      <div>
        <div className="flex items-center gap-2 text-signal text-xs font-mono uppercase tracking-widest mb-3">
          <ShieldAlert className="w-3.5 h-3.5" />
          Admin
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-semibold">System overview</h1>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <HealthTile
          icon={Database}
          label="MongoDB"
          value={health?.mongo ?? "..."}
          ok={health?.mongo === "healthy"}
        />
        <HealthTile
          icon={Server}
          label="Redis"
          value={health?.redis ?? "..."}
          ok={health?.redis === "healthy"}
        />
        <StatTile label="Users" value={health?.userCount} />
        <StatTile label="Scans" value={health?.scanCount} />
        <StatTile
          label="AI cost (est.)"
          value={health ? Number(health.aiCost.totalCostUsd.toFixed(4)) : undefined}
          prefix="$"
        />
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
          <ListChecks className="w-3.5 h-3.5" /> Queue (scan-processing)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
          <QueueTile label="Waiting" value={queue?.waiting} color="text-ink-secondary" />
          <QueueTile label="Active" value={queue?.active} color="text-tier-high" />
          <QueueTile label="Completed" value={queue?.completed} color="text-tier-verified" />
          <QueueTile label="Failed" value={queue?.failed} color="text-red-400" />
          <QueueTile label="Delayed" value={queue?.delayed} color="text-tier-estimated" />
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
          <Users className="w-3.5 h-3.5" /> Users
        </h2>
        <div className="bg-surface border border-border rounded-lg overflow-x-auto">
          <table className="w-full text-xs sm:text-sm">
            <thead>
              <tr className="text-left text-[10px] font-mono uppercase tracking-wider text-ink-muted bg-canvas">
                <th className="px-2 sm:px-4 py-2.5">Email</th>
                <th className="px-2 sm:px-4 py-2.5 hidden sm:table-cell">Role</th>
                <th className="px-2 sm:px-4 py-2.5">Credits</th>
                <th className="px-2 sm:px-4 py-2.5 hidden md:table-cell">Verified</th>
                <th className="px-2 sm:px-4 py-2.5 hidden lg:table-cell">Joined</th>
              </tr>
            </thead>
            <tbody>
              {usersLoading && (
                <tr>
                  <td colSpan={5} className="px-2 sm:px-4 py-4 text-ink-muted text-xs">
                    Loading...
                  </td>
                </tr>
              )}
              {users?.map((u) => (
                <tr key={u._id} className="border-t border-border-subtle">
                  <td className="px-2 sm:px-4 py-2.5 font-mono text-xs truncate max-w-[150px] sm:max-w-none">{u.email}</td>
                  <td className="px-2 sm:px-4 py-2.5 hidden sm:table-cell">
                    <span
                      className={`text-xs font-mono px-2 py-0.5 rounded-full ${
                        u.role === "admin"
                          ? "bg-signal/10 text-signal"
                          : "bg-ink-muted/10 text-ink-muted"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-2 sm:px-4 py-2.5 text-ink-secondary">{u.credits}</td>
                  <td className="px-2 sm:px-4 py-2.5 text-ink-secondary hidden md:table-cell">{u.emailVerified ? "Yes" : "No"}</td>
                  <td className="px-2 sm:px-4 py-2.5 text-ink-muted text-xs hidden lg:table-cell">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-ink-secondary mb-3">
          <ScanLine className="w-3.5 h-3.5" /> All scans
        </h2>
        <div className="bg-surface border border-border rounded-lg overflow-x-auto">
          <table className="w-full text-xs sm:text-sm">
            <thead>
              <tr className="text-left text-[10px] font-mono uppercase tracking-wider text-ink-muted bg-canvas">
                <th className="px-2 sm:px-4 py-2.5">URL</th>
                <th className="px-2 sm:px-4 py-2.5 hidden sm:table-cell">Owner</th>
                <th className="px-2 sm:px-4 py-2.5">Status</th>
                <th className="px-2 sm:px-4 py-2.5 hidden md:table-cell">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {scansLoading && (
                <tr>
                  <td colSpan={4} className="px-2 sm:px-4 py-4 text-ink-muted text-xs">
                    Loading...
                  </td>
                </tr>
              )}
              {scans?.map((s) => (
                <tr key={s._id} className="border-t border-border-subtle">
                  <td className="px-2 sm:px-4 py-2.5 font-mono text-xs truncate max-w-[150px] sm:max-w-[240px]">{s.url}</td>
                  <td className="px-2 sm:px-4 py-2.5 text-ink-secondary text-xs hidden sm:table-cell truncate">
                    {typeof s.owner === "string" ? s.owner : s.owner.email}
                  </td>
                  <td className="px-2 sm:px-4 py-2.5">
                    <StatusPill status={s.status as ScanStatus} />
                  </td>
                  <td className="px-2 sm:px-4 py-2.5 text-ink-muted text-xs hidden md:table-cell whitespace-nowrap">
                    {new Date(s.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function HealthTile({
  icon: Icon,
  label,
  value,
  ok,
}: {
  icon: typeof Database;
  label: string;
  value: string;
  ok?: boolean;
}) {
  return (
    <div className="bg-surface border border-border rounded-lg p-3 sm:p-4">
      <div className="flex items-center gap-2 text-ink-muted text-xs font-mono uppercase tracking-wider mb-2">
        <Icon className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{label}</span>
      </div>
      <p className={`font-display font-semibold text-sm sm:text-base ${ok ? "text-tier-verified" : "text-red-400"}`}>
        {value}
      </p>
    </div>
  );
}

function StatTile({ label, value, prefix }: { label: string; value?: number; prefix?: string }) {
  return (
    <div className="bg-surface border border-border rounded-lg p-3 sm:p-4">
      <p className="text-ink-muted text-xs font-mono uppercase tracking-wider mb-2">{label}</p>
      <p className="font-display font-semibold text-lg sm:text-2xl">
        {value !== undefined ? `${prefix ?? ""}${value}` : "..."}
      </p>
    </div>
  );
}

function QueueTile({ label, value, color }: { label: string; value?: number; color: string }) {
  return (
    <div className="bg-surface border border-border rounded-lg p-2 sm:p-3 text-center">
      <p className={`font-display font-semibold text-base sm:text-xl ${color}`}>{value ?? "-"}</p>
      <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-ink-muted mt-1">{label}</p>
    </div>
  );
}
