import React from "react";
import { ArrowRight, Flame, BatteryLow } from "lucide-react";
import type { HeatmapCell, NetworkMetrics } from "../types/gridpulse";
import { formatEnergy } from "../data/cleanData";

interface DemandCapacitySectionProps {
  metrics: NetworkMetrics;
  onSelectStation: (stationId: string) => void;
}

const DAY_ORDER = [0, 1, 2, 3, 4, 5, 6]; // Sun..Thu workweek, Fri..Sat weekend
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOUR_TICKS = [0, 3, 6, 9, 12, 15, 18, 21];

function heatStyle(pct: number): React.CSSProperties {
  if (pct >= 72) return { backgroundColor: "#1d4ed8" };
  if (pct >= 54) return { backgroundColor: "#2563eb" };
  if (pct >= 38) return { backgroundColor: "#0891b2" };
  if (pct >= 24) return { backgroundColor: "#38bdf8", opacity: 0.85 };
  if (pct >= 12) return { backgroundColor: "#38bdf8", opacity: 0.42 };
  if (pct >= 4) return { backgroundColor: "#94a3b8", opacity: 0.28 };
  return { backgroundColor: "var(--gp-surface-sunk)" };
}

export const DemandCapacitySection: React.FC<DemandCapacitySectionProps> = ({
  metrics,
  onSelectStation,
}) => {
  const [activeCell, setActiveCell] = React.useState<HeatmapCell | null>(null);

  const cellMap = React.useMemo(() => {
    const m = new Map<string, HeatmapCell>();
    metrics.heatmapCells.forEach((c) => m.set(`${c.dayIndex}-${c.hour}`, c));
    return m;
  }, [metrics.heatmapCells]);

  const peakCellFallback = React.useMemo(() => {
    return [...metrics.heatmapCells].sort(
      (a, b) => b.utilizationPct - a.utilizationPct
    )[0];
  }, [metrics.heatmapCells]);

  const displayedCell = activeCell ?? peakCellFallback;
  const maxUtil = Math.max(1, ...metrics.hotspots.map((s) => s.utilizationPct));

  return (
    <section aria-label="Demand and unused capacity analysis" className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-grid-blue-soft text-grid-blue">
            03
          </span>
          <h2 className="text-[17px] font-extrabold tracking-[-0.025em] text-ink-primary">
            Demand & Unused Capacity
          </h2>
          <span className="text-[12.5px] text-ink-muted hidden sm:inline">
            Peak commute hours versus idle healthy capacity
          </span>
        </div>
        <span className="font-mono text-[11px] text-ink-muted">
          {metrics.rangeLabel} · Asia/Dhaka (BST)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT (7 cols): Temporal Demand Heatmap */}
        <div className="lg:col-span-7 hairline-card rounded-2xl flex flex-col overflow-hidden">
          <div className="px-5 py-4 hairline-b flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-bold tracking-[-0.02em] text-ink-primary">
                Hourly Utilization Rhythm
              </h3>
              <p className="text-[11px] text-ink-muted">
                Bangladesh Sun–Thu workweek vs. Fri–Sat weekend
              </p>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[10px] text-ink-muted">
              <span>Low</span>
              <span className="w-3 h-2.5 rounded-[3px] bg-surface-sunk border border-border-hair" />
              <span className="w-3 h-2.5 rounded-[3px] bg-[#94a3b8]/35" />
              <span className="w-3 h-2.5 rounded-[3px] bg-[#38bdf8]/45" />
              <span className="w-3 h-2.5 rounded-[3px] bg-[#38bdf8]/85" />
              <span className="w-3 h-2.5 rounded-[3px] bg-[#0891b2]" />
              <span className="w-3 h-2.5 rounded-[3px] bg-[#2563eb]" />
              <span className="w-3 h-2.5 rounded-[3px] bg-[#1d4ed8]" />
              <span>Peak</span>
            </div>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-center overflow-x-auto">
            <div className="min-w-[520px]">
              {/* Hour axis header */}
              <div className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-[4px] mb-2">
                <div />
                {Array.from({ length: 24 }, (_, h) => (
                  <div
                    key={h}
                    className="text-center font-mono text-[9.5px] font-medium text-ink-muted tabular-nums"
                  >
                    {HOUR_TICKS.includes(h) ? `${String(h).padStart(2, "0")}` : ""}
                  </div>
                ))}
              </div>

              <div className="space-y-[4px]">
                {DAY_ORDER.map((dayIdx) => {
                  const isWeekend = dayIdx === 5 || dayIdx === 6;
                  return (
                    <React.Fragment key={dayIdx}>
                      {dayIdx === 5 && (
                        <div className="flex items-center gap-2 py-1.5">
                          <div className="w-[44px]" />
                          <div className="flex-1 border-t border-dashed border-border-strong" />
                          <span className="px-2 py-0.5 rounded-full bg-surface-sunk font-mono text-[9px] font-bold uppercase tracking-[0.06em] text-ink-muted">
                            Weekend
                          </span>
                        </div>
                      )}
                      <div className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-[4px] items-center">
                        <div
                          className={`font-mono text-[10.5px] pr-2 text-right ${
                            isWeekend
                              ? "text-ink-muted font-normal"
                              : "text-ink-primary font-semibold"
                          }`}
                        >
                          {DAY_LABELS[dayIdx]}
                        </div>
                        {Array.from({ length: 24 }, (_, h) => {
                          const cell = cellMap.get(`${dayIdx}-${h}`);
                          const pct = cell?.utilizationPct ?? 0;
                          const isSelected =
                            displayedCell?.dayIndex === dayIdx &&
                            displayedCell?.hour === h;

                          return (
                            <button
                              key={h}
                              type="button"
                              aria-label={`${DAY_LABELS[dayIdx]} ${String(h).padStart(2, "0")}:00 — ${pct}% utilization`}
                              onMouseEnter={() => cell && setActiveCell(cell)}
                              onFocus={() => cell && setActiveCell(cell)}
                              onMouseLeave={() => setActiveCell(null)}
                              className={`h-[27px] rounded-[5px] transition-all cursor-crosshair focus:outline-none ${
                                isSelected
                                  ? "ring-2 ring-ink-primary ring-offset-1 ring-offset-surface scale-[1.12] z-10 shadow-md"
                                  : "hover:scale-[1.08]"
                              }`}
                              style={heatStyle(pct)}
                            />
                          );
                        })}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stable Slot Readout Footer */}
          <div className="px-5 py-3 hairline-t sub-band flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px]">
            {displayedCell ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
                <span className="font-bold text-ink-primary">
                  {activeCell ? "Slot:" : "Peak:"}{" "}
                  {displayedCell.dayLabel}{" "}
                  {String(displayedCell.hour).padStart(2, "0")}:00–
                  {String((displayedCell.hour + 1) % 24).padStart(2, "0")}:00
                </span>
                <span className="text-grid-blue font-bold">
                  {displayedCell.utilizationPct.toFixed(0)}% utilized
                </span>
                <span className="text-ink-secondary">
                  {displayedCell.totalSessions} sessions
                </span>
                <span className="text-ink-muted">
                  ~{displayedCell.avgActiveChargers.toFixed(1)} bays
                </span>
              </div>
            ) : null}
            <span className="text-[11px] text-ink-muted">
              Idle window: <strong className="text-ink-primary font-semibold">{metrics.peakInsight.idleWindow}</strong> (~{metrics.peakInsight.idleUtilPct}%)
            </span>
          </div>
        </div>

        {/* RIGHT (5 cols): Station Capacity Spectrum */}
        <div className="lg:col-span-5 hairline-card rounded-2xl flex flex-col justify-between overflow-hidden">
          <div>
            <div className="px-5 py-4 hairline-b flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold tracking-[-0.02em] text-ink-primary">
                  Capacity Spectrum
                </h3>
                <p className="text-[11px] text-ink-muted">
                  Highest load vs. idle healthy stations
                </p>
              </div>
              <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-surface-sunk text-ink-muted">
                Util %
              </span>
            </div>

            <div className="p-5 space-y-5">
              {/* Hotspots */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.05em] text-grid-blue">
                    <Flame size={12} />
                    High Demand · Expand
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    Top {metrics.hotspots.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {metrics.hotspots.map((s) => (
                    <button
                      key={s.station.id}
                      type="button"
                      onClick={() => onSelectStation(s.station.id)}
                      className="w-full text-left group cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-[12.5px] mb-1.5">
                        <span className="truncate font-semibold text-ink-primary group-hover:text-grid-blue transition-colors">
                          {s.station.name}
                          <span className="font-mono text-[10px] text-ink-muted font-normal ml-1.5">
                            {s.station.area}
                          </span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] tabular-nums">
                          <span className="text-[10px] text-ink-muted hidden sm:inline">
                            {formatEnergy(s.energyKwh)}
                          </span>
                          <span className="font-bold px-1.5 py-0.5 rounded-full bg-grid-blue-soft text-grid-blue text-[10.5px]">
                            {Math.round(s.utilizationPct)}%
                          </span>
                          <ArrowRight
                            size={11}
                            className="text-ink-muted opacity-40 group-hover:opacity-100 group-hover:text-grid-blue transition-all"
                          />
                        </span>
                      </div>
                      <div className="w-full h-2 bg-surface-sunk rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#06b6d4] transition-all duration-300"
                          style={{
                            width: `${Math.max(10, (s.utilizationPct / maxUtil) * 100)}%`,
                          }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="hairline-t" />

              {/* Underutilized */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.05em] text-status-warn">
                    <BatteryLow size={12} />
                    Unused Capacity · Idle
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    Lowest {metrics.underutilized.length}
                  </span>
                </div>

                {metrics.underutilized.length === 0 ? (
                  <p className="text-[12px] text-ink-muted">
                    Not enough healthy stations in current zone filter.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {metrics.underutilized.map((s) => (
                      <button
                        key={s.station.id}
                        type="button"
                        onClick={() => onSelectStation(s.station.id)}
                        className="w-full text-left group cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 text-[12.5px] mb-1.5">
                          <span className="truncate font-semibold text-ink-primary group-hover:text-grid-blue transition-colors">
                            {s.station.name}
                            <span className="font-mono text-[10px] text-ink-muted font-normal ml-1.5">
                              {s.station.area}
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] tabular-nums">
                            <span className="text-[10px] text-ink-muted hidden sm:inline">
                              {s.onlineConnectors}/{s.totalConnectors} live
                            </span>
                            <span className="font-bold px-1.5 py-0.5 rounded-full bg-status-warn-bg text-status-warn text-[10.5px]">
                              {Math.round(s.utilizationPct)}%
                            </span>
                            <ArrowRight
                              size={11}
                              className="text-ink-muted opacity-40 group-hover:opacity-100 group-hover:text-grid-blue transition-all"
                            />
                          </span>
                        </div>
                        <div className="w-full h-2 bg-surface-sunk rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] transition-all duration-300"
                            style={{
                              width: `${Math.max(5, (s.utilizationPct / maxUtil) * 100)}%`,
                            }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="px-5 py-3 hairline-t sub-band text-[10px] font-mono text-ink-muted">
            Faulted stations excluded so outages never appear as low demand.
          </div>
        </div>
      </div>
    </section>
  );
};
