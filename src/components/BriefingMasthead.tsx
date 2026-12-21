import React from "react";
import { ArrowDownRight, ArrowUpRight, Activity, ShieldAlert, Clock } from "lucide-react";
import type { DhakaArea, NetworkMetrics } from "../types/gridpulse";

interface BriefingMastheadProps {
  metrics: NetworkMetrics;
  selectedArea: DhakaArea | "All";
  onJumpToQueue: () => void;
  onInspectTopCritical: () => void;
  onResetArea: () => void;
}

export const BriefingMasthead: React.FC<BriefingMastheadProps> = ({
  metrics,
  selectedArea,
  onJumpToQueue,
  onInspectTopCritical,
  onResetArea,
}) => {
  const scopeLabel = selectedArea === "All" ? "Dhaka Network" : `${selectedArea} Zone`;
  const hasCritical = metrics.criticalStations > 0;
  const hasWarning = metrics.warningStations > 0;

  const tone = hasCritical
    ? {
        glow: "radial-gradient(ellipse 46% 90% at 0% 50%, rgba(225, 29, 72, 0.13), transparent 70%)",
        dot: "bg-status-crit-fill",
        badge: "bg-status-crit-bg text-status-crit border-status-crit/25",
        arc: "var(--gp-crit-fill)",
        label: "DEGRADED · DISPATCH REQUIRED",
        headline: `${metrics.criticalStations} critical station${metrics.criticalStations > 1 ? "s" : ""} need immediate dispatch.`,
      }
    : hasWarning
      ? {
          glow: "radial-gradient(ellipse 46% 90% at 0% 50%, rgba(245, 158, 11, 0.14), transparent 70%)",
          dot: "bg-status-warn-fill",
          badge: "bg-status-warn-bg text-status-warn border-status-warn/25",
          arc: "var(--gp-warn-fill)",
          label: "ATTENTION ADVISED",
          headline: `${metrics.warningStations} station${metrics.warningStations > 1 ? "s" : ""} showing degraded bays or silent heartbeats.`,
        }
      : {
          glow: "radial-gradient(ellipse 46% 90% at 0% 50%, rgba(16, 185, 129, 0.14), transparent 70%)",
          dot: "bg-status-ok-fill",
          badge: "bg-status-ok-bg text-status-ok border-status-ok/25",
          arc: "var(--gp-ok-fill)",
          label: "NOMINAL OPERATION",
          headline: `All ${metrics.totalStations} stations in ${scopeLabel} are operating normally.`,
        };

  // Radial gauge geometry
  const radius = 31;
  const circumference = 2 * Math.PI * radius;
  const pctClamped = Math.max(0, Math.min(100, metrics.uptimePct));
  const strokeOffset = circumference - (pctClamped / 100) * circumference;

  const topStation = metrics.priorityQueue[0] ?? null;

  return (
    <section
      aria-label="Network health verdict"
      className="relative hairline-card rounded-2xl overflow-hidden"
    >
      {/* Subtle Ambient Health Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: tone.glow }}
      />

      <div className="relative p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
        {/* Left: Editorial Verdict + Action Pills */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] font-bold tracking-[0.05em] ${tone.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${tone.dot} ${hasCritical ? "live-dot" : ""}`} />
              {tone.label}
            </span>
            <span className="font-mono text-[11px] font-medium text-ink-muted">
              01 · {scopeLabel}
            </span>
            {selectedArea !== "All" && (
              <button
                type="button"
                onClick={onResetArea}
                className="text-[11px] font-semibold text-grid-blue hover:underline cursor-pointer"
              >
                Reset to all Dhaka
              </button>
            )}
          </div>

          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-[-0.03em] leading-[1.18] text-ink-primary">
            {tone.headline}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Activity size={13} className="text-status-ok" />
              <strong className="font-semibold text-ink-primary tabular-nums">{metrics.onlineConnectors}/{metrics.totalConnectors}</strong> connectors verified online
            </span>
            {metrics.overdueTicketCount > 0 && (
              <span className="inline-flex items-center gap-1.5 text-status-crit font-medium">
                <ShieldAlert size={13} />
                {metrics.overdueTicketCount} overdue SLA ticket{metrics.overdueTicketCount > 1 ? "s" : ""}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} className="text-grid-blue" />
              <strong className="font-semibold text-ink-primary tabular-nums">{metrics.chargingNowConnectors}</strong> active charging sessions
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {hasCritical && topStation && (
              <button
                type="button"
                onClick={onInspectTopCritical}
                className="h-8.5 px-3.5 rounded-xl bg-ink-primary hover:bg-grid-blue text-canvas text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                Inspect {topStation.station.id}
                <ArrowUpRight size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={onJumpToQueue}
              className="h-8.5 px-3.5 rounded-xl bg-surface-sunk hover:bg-border-hair border border-border-hair text-ink-primary text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              Open Triage Queue ({metrics.priorityQueue.length})
              <ArrowDownRight size={13} />
            </button>
          </div>
        </div>

        {/* Right: Radial Uptime Gauge + Crisp Telemetry Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0 xl:w-[500px]">
          {/* Radial Uptime Card */}
          <div className="rounded-2xl bg-surface-sunk/70 border border-border-hair px-4 py-3.5 flex items-center gap-3.5">
            <div className="relative w-[74px] h-[74px] shrink-0">
              <svg viewBox="0 0 74 74" className="w-full h-full -rotate-90">
                <circle
                  cx="37"
                  cy="37"
                  r={radius}
                  fill="none"
                  stroke="var(--gp-border-strong)"
                  strokeOpacity="0.45"
                  strokeWidth="6.5"
                />
                <circle
                  cx="37"
                  cy="37"
                  r={radius}
                  fill="none"
                  stroke={tone.arc}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono text-[13px] font-bold tabular-nums text-ink-primary">
                  {metrics.uptimePct.toFixed(0)}%
                </span>
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                Uptime
              </div>
              <div className="mt-0.5 font-mono text-[18px] font-bold tabular-nums text-ink-primary">
                {metrics.uptimePct.toFixed(1)}%
              </div>
              <div className="font-mono text-[10.5px] text-ink-muted">
                verified live
              </div>
            </div>
          </div>

          {/* Open Faults Chip */}
          <div className="rounded-2xl bg-surface-sunk/70 border border-border-hair px-4 py-3.5 flex flex-col justify-between">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              Open Faults
            </div>
            <div className="my-1 flex items-baseline gap-2">
              <span className="font-mono text-[28px] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink-primary">
                {metrics.openFaultCount}
              </span>
              {metrics.criticalFaultCount > 0 && (
                <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded-full bg-status-crit-bg text-status-crit">
                  {metrics.criticalFaultCount} crit
                </span>
              )}
            </div>
            <div className="font-mono text-[10.5px] text-ink-muted tabular-nums">
              {metrics.unassignedTicketCount > 0
                ? `${metrics.unassignedTicketCount} unassigned`
                : `${metrics.overdueTicketCount} SLA breached`}
            </div>
          </div>

          {/* Fleet ETA Chip */}
          <div className="rounded-2xl bg-surface-sunk/70 border border-border-hair px-4 py-3.5 flex flex-col justify-between">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              Fleet ETA
            </div>
            <div className="my-1 font-mono text-[28px] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink-primary">
              {metrics.avgDispatchEtaMin > 0 ? `${metrics.avgDispatchEtaMin}m` : "—"}
            </div>
            <div className="font-mono text-[10.5px] text-status-ok font-medium">
              {metrics.priorityQueue.length > 0 ? "crews en route" : "queue clear"}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
