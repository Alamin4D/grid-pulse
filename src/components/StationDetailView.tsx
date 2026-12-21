import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  ArrowLeft,
  Zap,
  AlertTriangle,
  Clock,
  CheckCircle2,
  MapPin,
  Wrench,
  ShieldAlert,
  Send,
} from "lucide-react";
import type {
  CleanedCharger,
  CleanedDataset,
  DateRangeKey,
  RawTicket,
  StationSummary,
} from "../types/gridpulse";
import { DHAKA_OFFSET_MS } from "../data/generateRawDataset";
import {
  formatBdt,
  formatBdtExact,
  formatEnergy,
  formatRelativeHours,
  formatShortTime,
} from "../data/cleanData";

interface StationDetailViewProps {
  summary: StationSummary;
  cleaned: CleanedDataset;
  rangeKey: DateRangeKey;
  tickets: RawTicket[];
  onBack: () => void;
  onDispatchTicket: (ticketId: string, technician: string) => void;
  onResolveTicket: (ticketId: string) => void;
}


const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function chargerStatusBadge(c: CleanedCharger) {
  switch (c.derivedStatus) {
    case "available":
      return {
        label: "Available",
        cls: "bg-status-ok-bg text-status-ok border-status-ok/25",
        bar: "bg-status-ok-fill",
      };
    case "charging":
      return {
        label: "Charging",
        cls: "bg-grid-blue-soft text-grid-blue border-grid-blue/25",
        bar: "bg-gradient-to-r from-[#2563eb] to-[#06b6d4]",
      };
    case "stale_heartbeat":
      return {
        label: "Suspected Offline",
        cls: "bg-status-warn-bg text-status-warn border-status-warn/25",
        bar: "bg-status-warn-fill",
      };
    case "faulted":
      return {
        label: "Faulted",
        cls: "bg-status-crit-bg text-status-crit border-status-crit/25",
        bar: "bg-status-crit-fill",
      };
    case "offline":
      return {
        label: "Offline",
        cls: "bg-status-crit-bg text-status-crit border-status-crit/25",
        bar: "bg-status-crit-fill",
      };
    case "maintenance":
      return {
        label: "Maintenance",
        cls: "bg-surface-sunk text-ink-secondary border-border-hair",
        bar: "bg-slate-prev",
      };
  }
}

export const StationDetailView: React.FC<StationDetailViewProps> = ({
  summary,
  cleaned,
  rangeKey,
  tickets,
  onBack,
  onDispatchTicket,
  onResolveTicket,
}) => {
  const { station, chargers } = summary;
  const [showQuarantined, setShowQuarantined] = React.useState(false);
  const [selectedTech, setSelectedTech] = React.useState(cleaned.technicianPool[0]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onBack();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onBack]);

  const days = rangeKey === "7d" ? 7 : rangeKey === "14d" ? 14 : 30;
  const snapshotDhaka = new Date(cleaned.snapshotMs + DHAKA_OFFSET_MS);
  const todayStartMs =
    Date.UTC(
      snapshotDhaka.getUTCFullYear(),
      snapshotDhaka.getUTCMonth(),
      snapshotDhaka.getUTCDate()
    ) - DHAKA_OFFSET_MS;
  const rangeStartMs = todayStartMs - (days - 1) * 86400_000;

  const stationSessions = React.useMemo(() => {
    return cleaned.sessions.filter((s) => {
      if (s.stationId !== station.id) return false;
      const ms = Date.parse(s.startTime);
      return ms >= rangeStartMs && ms <= cleaned.snapshotMs;
    });
  }, [cleaned.sessions, cleaned.snapshotMs, station.id, rangeStartMs]);

  const stationQuarantined = React.useMemo(
    () => cleaned.quarantinedSessions.filter((q) => q.raw.stationId === station.id),
    [cleaned.quarantinedSessions, station.id]
  );

  const stationFaults = React.useMemo(
    () =>
      cleaned.faults
        .filter((f) => f.stationId === station.id)
        .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt)),
    [cleaned.faults, station.id]
  );

  const stationTickets = React.useMemo(
    () =>
      tickets
        .filter((t) => t.stationId === station.id)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [tickets, station.id]
  );

  const dailyTrend = React.useMemo(() => {
    const out: Array<{ label: string; energyKwh: number; sessions: number }> = [];
    for (let i = 0; i < days; i++) {
      const dMs = rangeStartMs + i * 86400_000;
      const d = new Date(dMs + DHAKA_OFFSET_MS);
      const dayKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
      const label = `${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`;
      const rows = stationSessions.filter((s) => s.dayKey === dayKey);
      out.push({
        label,
        energyKwh: Number(rows.reduce((a, r) => a + r.energyKwh, 0).toFixed(1)),
        sessions: rows.length,
      });
    }
    return out;
  }, [days, rangeStartMs, stationSessions]);

  const chargerRollups = React.useMemo(() => {
    const map = new Map<string, { kwh: number; sessions: number }>();
    stationSessions.forEach((s) => {
      const cur = map.get(s.chargerId) ?? { kwh: 0, sessions: 0 };
      cur.kwh += s.energyKwh;
      cur.sessions += 1;
      map.set(s.chargerId, cur);
    });
    return map;
  }, [stationSessions]);

  const openTicket = stationTickets.find((t) => t.status !== "resolved") ?? null;

  const glowColor =
    summary.healthLevel === "critical"
      ? "rgba(225, 29, 72, 0.14)"
      : summary.healthLevel === "warning"
        ? "rgba(245, 158, 11, 0.14)"
        : "rgba(16, 185, 129, 0.14)";

  return (
    <div className="space-y-5 pb-10">
      {/* Breadcrumb Back */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface border border-border-hair hover:border-border-strong text-[12px] font-semibold text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          Back to Overview
          <kbd className="hidden sm:inline font-mono text-[9.5px] px-1.5 py-0.5 rounded-md bg-surface-sunk border border-border-hair text-ink-muted">
            ESC
          </kbd>
        </button>

        <span className="font-mono text-[11px] text-ink-muted">
          {rangeKey.toUpperCase()} window · {station.gridFeeder}
        </span>
      </div>

      {/* Hero Station Card */}
      <div className="hairline-card rounded-2xl overflow-hidden relative">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 46% 90% at 0% 50%, ${glowColor}, transparent 72%)`,
          }}
        />

        <div className="relative p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className="font-mono text-[11px] font-bold text-ink-primary bg-surface-sunk border border-border-hair px-2 py-0.5 rounded-full">
                {station.id}
              </span>
              <span
                className={`font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                  summary.healthLevel === "critical"
                    ? "bg-status-crit-bg text-status-crit border-status-crit/25"
                    : summary.healthLevel === "warning"
                      ? "bg-status-warn-bg text-status-warn border-status-warn/25"
                      : "bg-status-ok-bg text-status-ok border-status-ok/25"
                }`}
              >
                {summary.urgencyTier === "OK"
                  ? "Healthy"
                  : `${summary.urgencyTier} · Score ${summary.urgencyScore}`}
              </span>
              <span className="text-[11.5px] text-ink-muted font-medium">
                {station.siteType} · ৳{station.tariffBdtPerKwh}/kWh
              </span>
            </div>

            <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-[-0.03em] text-ink-primary">
              {station.name}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-secondary">
              <MapPin size={14} className="text-grid-blue shrink-0" />
              {station.address}, {station.area}, Dhaka
            </p>

            {summary.urgencyReasons.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {summary.urgencyReasons.map((r, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-surface-sunk border border-border-hair text-ink-primary"
                  >
                    <AlertTriangle size={12} className="text-status-warn shrink-0" />
                    {r}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right KPI Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0 xl:w-[490px]">
            {[
              { label: "Bays Live", val: `${summary.onlineConnectors}/${summary.totalConnectors}` },
              { label: "Delivered", val: formatEnergy(summary.energyKwh) },
              { label: "Revenue", val: formatBdt(summary.revenueBdt) },
              { label: "Utilization", val: `${Math.round(summary.utilizationPct)}%` },
            ].map((k) => (
              <div
                key={k.label}
                className="rounded-xl bg-surface-sunk/75 border border-border-hair px-3.5 py-3"
              >
                <div className="text-[9.5px] font-mono font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  {k.label}
                </div>
                <div className="mt-1 font-mono text-[19px] font-bold tabular-nums text-ink-primary">
                  {k.val}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Dispatch Strip */}
        {openTicket && (
          <div className="relative px-5 sm:px-6 py-3.5 hairline-t sub-band flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-2.5 text-[12.5px]">
              <Wrench size={15} className="text-grid-blue mt-0.5 shrink-0" />
              <div>
                <span className="font-mono font-bold text-ink-primary">
                  {openTicket.id} ({openTicket.priority})
                </span>
                <span className="mx-1.5 text-ink-muted">·</span>
                <span className="text-ink-secondary">
                  {openTicket.assignedTo
                    ? `${openTicket.assignedTo} (${openTicket.status.replace("_", " ")}${openTicket.etaMinutes ? ` · ETA ${openTicket.etaMinutes}m` : ""})`
                    : "Unassigned — awaiting technician dispatch"}
                </span>
                {Date.parse(openTicket.slaDueAt) < cleaned.snapshotMs && (
                  <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-crit-bg font-mono text-[10px] font-bold text-status-crit">
                    <Clock size={10} /> SLA Overdue
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {openTicket.status === "open" && (
                <>
                  <select
                    aria-label="Select technician"
                    value={selectedTech}
                    onChange={(e) => setSelectedTech(e.target.value)}
                    className="h-9 px-3 rounded-xl bg-surface border border-border-hair text-[12px] font-medium text-ink-primary focus:outline-none focus:border-grid-blue"
                  >
                    {cleaned.technicianPool.map((tech) => (
                      <option key={tech} value={tech}>
                        {tech}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onDispatchTicket(openTicket.id, selectedTech)}
                    className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#0891b2] hover:opacity-92 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Send size={12} />
                    Dispatch
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => onResolveTicket(openTicket.id)}
                className="h-9 px-3.5 rounded-xl bg-surface border border-border-hair hover:border-status-ok text-ink-primary hover:text-status-ok text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 size={13} />
                Mark Resolved
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Physical Charger Bays */}
      <section aria-label="Physical chargers">
        <div className="flex items-center justify-between mb-3 px-0.5">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink-primary">
            Connector Bays ({chargers.length})
          </h2>
          <span className="font-mono text-[11px] text-ink-muted">
            Stale heartbeats (&gt;6h) automatically reclassified
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {chargers.map((c) => {
            const st = chargerStatusBadge(c);
            const roll = chargerRollups.get(c.id) ?? { kwh: 0, sessions: 0 };
            const isCharging = c.derivedStatus === "charging";
            const livePowerPct = isCharging ? 74 : c.derivedStatus === "available" ? 0 : 0;

            return (
              <div
                key={c.id}
                className="hairline-card hairline-card-interactive rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className={`h-1 w-full ${st.bar}`} />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-bold text-ink-primary flex items-center gap-1.5">
                        <Zap
                          size={13}
                          className={isCharging ? "text-grid-blue" : "text-ink-muted"}
                        />
                        {c.label}
                      </span>
                      <span
                        className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </div>

                    <div className="mt-2 font-mono text-[11px] text-ink-muted flex items-center justify-between">
                      <span>{c.maxKw} kW · {c.connectorType}</span>
                      <span>FW {c.firmwareVersion}</span>
                    </div>

                    {isCharging && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between font-mono text-[10px] text-grid-blue mb-1">
                          <span>Active draw</span>
                          <span className="font-bold">{Math.round(c.maxKw * 0.74)} kW</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-surface-sunk overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#06b6d4]"
                            style={{ width: `${livePowerPct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {c.activeFault ? (
                      <div className="mt-3 p-2.5 rounded-xl bg-status-crit-bg border border-status-crit/20 text-[11px] text-status-crit">
                        <span className="font-mono font-bold">{c.activeFault.code}:</span>{" "}
                        {c.activeFault.title}
                      </div>
                    ) : c.flaggedStaleAnomaly ? (
                      <div className="mt-3 p-2.5 rounded-xl bg-status-warn-bg border border-status-warn/25 text-[11px] text-status-warn">
                        Raw &ldquo;{c.status}&rdquo; ignored — silent {c.hoursSinceHeartbeat.toFixed(1)}h.
                      </div>
                    ) : !isCharging ? (
                      <div className="mt-3 text-[11.5px] text-ink-secondary">
                        Heartbeat:{" "}
                        <span className="font-mono font-medium text-ink-primary">
                          {formatRelativeHours(cleaned.snapshotMs, c.lastHeartbeat)}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="px-4 py-2.5 hairline-t sub-band flex items-center justify-between font-mono text-[10.5px] tabular-nums text-ink-muted">
                  <span>{roll.sessions} sessions</span>
                  <span className="text-ink-primary font-bold">{formatEnergy(roll.kwh)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trend Chart + Faults & Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 hairline-card rounded-2xl flex flex-col overflow-hidden">
          <div className="px-5 py-4 hairline-b flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink-primary">
                Daily Energy Delivered
              </h2>
              <p className="text-[11px] text-ink-muted">
                Cleaned kWh throughput over last {days} days
              </p>
            </div>
            <span className="font-mono text-[11.5px] text-grid-blue font-bold tabular-nums px-2.5 py-1 rounded-full bg-grid-blue-soft">
              {formatEnergy(summary.energyKwh)}
            </span>
          </div>

          <div className="p-5 flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={dailyTrend}
                margin={{ top: 8, right: 6, left: -14, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gpBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#0891b2" stopOpacity={0.82} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--gp-grid-line)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval={days === 30 ? 4 : days === 14 ? 1 : 0}
                  tick={{ fill: "var(--gp-ink-muted)", fontSize: 10.5, fontFamily: "JetBrains Mono, monospace" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--gp-ink-muted)", fontSize: 10.5, fontFamily: "JetBrains Mono, monospace" }}
                />
                <Tooltip
                  cursor={{ fill: "var(--gp-surface-sunk)", opacity: 0.7 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload;
                    return (
                      <div className="bg-surface-elevated backdrop-blur-md border border-border-strong rounded-xl px-3.5 py-2.5 shadow-xl text-[11.5px] font-mono">
                        <div className="text-ink-muted mb-1">{p.label}</div>
                        <div className="text-ink-primary font-bold tabular-nums">
                          {p.energyKwh} kWh
                        </div>
                        <div className="text-ink-secondary">{p.sessions} sessions</div>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="energyKwh"
                  fill="url(#gpBarGrad)"
                  radius={[6, 6, 2, 2]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Faults & Tickets */}
        <div className="lg:col-span-5 hairline-card rounded-2xl flex flex-col overflow-hidden">
          <div className="px-5 py-4 hairline-b flex items-center justify-between">
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink-primary">
              Faults & Tickets
            </h2>
            <span className="font-mono text-[11px] text-ink-muted">
              {summary.activeFaults.length} active · {stationFaults.length} total
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[305px] divide-y divide-border-hair">
            {stationFaults.length === 0 ? (
              <div className="py-12 px-5 text-center">
                <CheckCircle2 size={26} className="mx-auto text-status-ok mb-2" />
                <div className="text-[13.5px] font-bold text-ink-primary">
                  Clean fault history
                </div>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  Zero hardware or grid faults recorded at this station.
                </p>
              </div>
            ) : (
              stationFaults.map((f) => {
                const tkt = stationTickets.find((t) => t.faultId === f.id);
                const isOpen = f.resolvedAt === null;
                return (
                  <div key={f.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-surface-sunk text-ink-secondary">
                            {f.code}
                          </span>
                          <span
                            className={`font-mono text-[10px] font-bold uppercase ${
                              !isOpen
                                ? "text-status-ok"
                                : f.severity === "critical"
                                  ? "text-status-crit"
                                  : "text-status-warn"
                            }`}
                          >
                            {isOpen ? f.severity : "resolved"}
                          </span>
                        </div>
                        <div className="mt-1.5 text-[13px] font-bold text-ink-primary">
                          {f.title}
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-ink-muted shrink-0">
                        {formatRelativeHours(cleaned.snapshotMs, f.startedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-ink-secondary leading-relaxed">
                      {f.description}
                    </p>
                    {tkt && (
                      <div className="mt-2 font-mono text-[10.5px] text-ink-muted flex flex-wrap items-center gap-2">
                        <span className="text-ink-primary font-semibold">{tkt.id}</span>
                        <span>· {tkt.assignedTo ?? "Unassigned"}</span>
                        <span>· {tkt.status.replace("_", " ")}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Sessions Log */}
      <section className="hairline-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 hairline-b flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink-primary">
              Recent Charging Sessions
            </h2>
            <p className="text-[11px] text-ink-muted">
              {stationSessions.length} valid sessions in window
              {stationQuarantined.length > 0 &&
                ` · ${stationQuarantined.length} quarantined anomalies excluded`}
            </p>
          </div>

          {stationQuarantined.length > 0 && (
            <button
              type="button"
              onClick={() => setShowQuarantined((v) => !v)}
              className={`h-8.5 px-3 rounded-xl border text-[11.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showQuarantined
                  ? "bg-status-warn-bg border-status-warn/40 text-status-warn"
                  : "bg-surface border-border-hair text-ink-secondary hover:text-ink-primary"
              }`}
            >
              <ShieldAlert size={13} />
              {showQuarantined ? "Hide" : "Show"} quarantined ({stationQuarantined.length})
            </button>
          )}
        </div>

        <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
          <table className="w-full text-left border-collapse min-w-[660px]">
            <thead className="sticky top-0 table-head-surface hairline-b">
              <tr className="text-[10px] font-mono uppercase tracking-[0.07em] text-ink-muted">
                <th className="py-2.5 pl-5 pr-2 font-semibold">Session ID</th>
                <th className="py-2.5 px-2 font-semibold">Bay</th>
                <th className="py-2.5 px-2 font-semibold">Started (BST)</th>
                <th className="py-2.5 px-2 font-semibold">Duration</th>
                <th className="py-2.5 px-2 font-semibold text-right">Energy</th>
                <th className="py-2.5 px-2 font-semibold text-right">Revenue</th>
                <th className="py-2.5 pl-2 pr-5 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hair text-[12px]">
              {showQuarantined &&
                stationQuarantined.map((q, idx) => (
                  <tr
                    key={`q-${idx}-${q.raw.id}`}
                    className="bg-status-warn-bg/50 text-ink-secondary"
                  >
                    <td className="py-2.5 pl-5 pr-2 font-mono text-[11px] font-semibold text-status-warn">
                      {q.raw.id}
                      <div className="text-[10px] font-sans text-status-warn/90">
                        {q.anomaly.summary}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px]">
                      {q.raw.chargerId.split("-").pop()}
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px]">
                      {formatShortTime(q.raw.startTime)}
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px]">
                      {Math.round(
                        (Date.parse(q.raw.endTime) - Date.parse(q.raw.startTime)) / 60_000
                      )}m
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] text-right line-through">
                      {q.raw.energyKwh} kWh
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] text-right line-through">
                      {formatBdtExact(q.raw.revenueBdt)}
                    </td>
                    <td className="py-2.5 pl-2 pr-5 text-right">
                      <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-status-warn-bg text-status-warn border border-status-warn/25">
                        {q.anomaly.action}
                      </span>
                    </td>
                  </tr>
                ))}

              {stationSessions.slice(0, 40).map((s) => (
                <tr key={s.id} className="hover:bg-surface-sunk/55 transition-colors">
                  <td className="py-2.5 pl-5 pr-2 font-mono text-[11px] font-semibold text-ink-primary">
                    {s.id}
                  </td>
                  <td className="py-2.5 px-2 font-mono text-[11px] text-ink-secondary">
                    {s.chargerId.split("-").pop()}
                  </td>
                  <td className="py-2.5 px-2 font-mono text-[11px] text-ink-secondary">
                    {formatShortTime(s.startTime)}
                  </td>
                  <td className="py-2.5 px-2 font-mono text-[11px] text-ink-secondary tabular-nums">
                    {Math.round(s.durationMinutes)}m
                  </td>
                  <td className="py-2.5 px-2 font-mono text-[11px] text-right text-ink-primary font-semibold tabular-nums">
                    {s.energyKwh.toFixed(1)} kWh
                  </td>
                  <td className="py-2.5 px-2 font-mono text-[11px] text-right text-ink-primary tabular-nums">
                    {formatBdtExact(s.revenueBdt)}
                  </td>
                  <td className="py-2.5 pl-2 pr-5 text-right">
                    <span
                      className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        s.status === "completed"
                          ? "bg-status-ok-bg text-status-ok"
                          : "bg-status-warn-bg text-status-warn"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
