import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, AlertTriangle } from "lucide-react";
import type { AnomalyCategory, CleanedDataset } from "../types/gridpulse";
import { formatBdtExact } from "../data/cleanData";

interface AnomalyAuditDrawerProps {
  open: boolean;
  onClose: () => void;
  cleaned: CleanedDataset;
  onJumpToStation: (stationId: string) => void;
}


const CATEGORY_LABELS: Record<AnomalyCategory, string> = {
  stale_heartbeat_mismatch: "Stale Heartbeat",
  power_duration_outlier: "Physics Outlier",
  negative_or_zero_energy: "Zero / Negative kWh",
  duplicate_session: "Duplicate Row",
  future_timestamp: "Future Clock Drift",
  orphaned_reference: "Orphaned Fault",
};

export const AnomalyAuditDrawer: React.FC<AnomalyAuditDrawerProps> = ({
  open,
  onClose,
  cleaned,
  onJumpToStation,
}) => {
  const [filterCat, setFilterCat] = React.useState<AnomalyCategory | "all">("all");
  const stationIds = React.useMemo(
    () => new Set(cleaned.stations.map((s) => s.id)),
    [cleaned.stations]
  );

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const counts = React.useMemo(() => {
    const map: Partial<Record<AnomalyCategory, number>> = {};
    cleaned.anomalies.forEach((a) => {
      map[a.category] = (map[a.category] ?? 0) + 1;
    });
    return map;
  }, [cleaned.anomalies]);

  const visible =
    filterCat === "all"
      ? cleaned.anomalies
      : cleaned.anomalies.filter((a) => a.category === filterCat);

  const { impact } = cleaned;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[3px] z-40"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Data Hygiene and Anomaly Audit"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[540px] bg-surface border-l border-border-strong shadow-2xl z-50 flex flex-col sm:rounded-l-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 hairline-b flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-status-ok-bg text-status-ok flex items-center justify-center">
                    <ShieldCheck size={15} />
                  </span>
                  <h2 className="text-[15.5px] font-bold tracking-[-0.02em] text-ink-primary">
                    Data Hygiene & Anomaly Audit
                  </h2>
                </div>
                <p className="mt-1 text-[12px] text-ink-secondary">
                  {cleaned.anomalies.length} questionable records detected and handled transparently.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close audit drawer"
                className="w-8 h-8 rounded-xl border border-border-hair flex items-center justify-center text-ink-secondary hover:text-ink-primary hover:bg-surface-sunk transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Impact Summary Chips */}
            <div className="px-5 py-3.5 sub-band hairline-b grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-surface border border-border-hair p-2.5">
                <div className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-ink-muted">
                  Quarantined
                </div>
                <div className="mt-0.5 font-mono text-[16px] font-bold tabular-nums text-ink-primary">
                  {impact.removedSessionCount}
                  <span className="text-[10px] font-normal text-ink-muted ml-1">
                    /{impact.rawSessionCount}
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-surface border border-border-hair p-2.5">
                <div className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-ink-muted">
                  Phantom Rev
                </div>
                <div className="mt-0.5 font-mono text-[16px] font-bold tabular-nums text-status-warn">
                  {formatBdtExact(impact.revenueInflatedBdt)}
                </div>
              </div>
              <div className="rounded-xl bg-surface border border-border-hair p-2.5">
                <div className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-ink-muted">
                  Uptime Gap
                </div>
                <div className="mt-0.5 font-mono text-[16px] font-bold tabular-nums text-status-crit">
                  +{impact.uptimeOverstatedPct.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="px-5 py-3 hairline-b flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilterCat("all")}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                  filterCat === "all"
                    ? "bg-grid-blue text-white"
                    : "bg-surface-sunk text-ink-secondary hover:text-ink-primary"
                }`}
              >
                All ({cleaned.anomalies.length})
              </button>
              {(Object.keys(CATEGORY_LABELS) as AnomalyCategory[]).map((cat) => {
                const cnt = counts[cat] ?? 0;
                if (cnt === 0) return null;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                      filterCat === cat
                        ? "bg-grid-blue text-white"
                        : "bg-surface-sunk text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    {CATEGORY_LABELS[cat]} ({cnt})
                  </button>
                );
              })}
            </div>

            {/* Anomaly Feed */}
            <div className="flex-1 overflow-y-auto divide-y divide-border-hair">
              {visible.map((a) => {
                const validStationLink = stationIds.has(a.stationId);
                return (
                  <div key={a.id} className="px-5 py-4 hover:bg-surface-sunk/40 transition-colors">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <AlertTriangle
                          size={12}
                          className={
                            a.action === "reclassified"
                              ? "text-status-crit"
                              : "text-status-warn"
                          }
                        />
                        <span className="font-mono text-[10.5px] font-bold text-ink-primary">
                          {CATEGORY_LABELS[a.category]}
                        </span>
                        <span className="font-mono text-[10px] text-ink-muted">
                          · {a.entityId}
                        </span>
                      </div>

                      <span
                        className={`font-mono text-[9.5px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                          a.action === "reclassified"
                            ? "bg-status-crit-bg text-status-crit border-status-crit/25"
                            : "bg-status-warn-bg text-status-warn border-status-warn/25"
                        }`}
                      >
                        {a.action}
                      </span>
                    </div>

                    <div className="text-[12.5px] font-semibold text-ink-primary">
                      {a.summary}
                    </div>
                    <div className="mt-1 text-[11px] text-ink-secondary">
                      <strong className="font-semibold text-ink-primary">Rule:</strong> {a.rule}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-ink-muted">{a.impactNote}</span>
                      {validStationLink && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onJumpToStation(a.stationId);
                          }}
                          className="font-mono text-[10.5px] font-semibold text-grid-blue hover:underline shrink-0 cursor-pointer"
                        >
                          Inspect {a.stationId} →
                        </button>
                      )}
                    </div>

                    <details className="mt-2">
                      <summary className="text-[10.5px] font-mono text-ink-muted cursor-pointer hover:text-ink-primary select-none">
                        View raw export snippet
                      </summary>
                      <pre className="mt-1.5 p-3 rounded-xl bg-surface-sunk border border-border-hair font-mono text-[10px] text-ink-secondary overflow-x-auto leading-relaxed">
                        {JSON.stringify(a.rawSample, null, 2)}
                      </pre>
                    </details>
                  </div>
                );
              })}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
