import React from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ArrowUpRight, ArrowDownRight, Zap, Wallet, PlugZap, Gauge } from "lucide-react";
import type { DhakaArea, NetworkMetrics } from "../types/gridpulse";
import { formatBdt, formatBdtExact, formatEnergy } from "../data/cleanData";

interface BusinessPerformanceProps {
  metrics: NetworkMetrics;
  selectedArea: DhakaArea | "All";
  onAreaChange: (area: DhakaArea | "All") => void;
}

type ChartMetric = "energy" | "revenue" | "sessions";

function DeltaBadge({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const positive = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-mono text-[10.5px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
        positive
          ? "bg-status-ok-bg text-status-ok"
          : "bg-status-crit-bg text-status-crit"
      }`}
    >
      {positive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
      {positive ? "+" : ""}
      {value.toFixed(1)}
      {suffix}
    </span>
  );
}

interface MiniSparklineProps {
  data: Array<{ v: number }>;
  color: string;
  id: string;
}

const MiniSparkline: React.FC<MiniSparklineProps> = ({ data, color, id }) => (
  <div className="h-[34px] w-[76px] sm:w-[88px] shrink-0">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.28} />
            <stop offset="100%" stopColor={color} stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.8}
          fill={`url(#${id})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

export const BusinessPerformance: React.FC<BusinessPerformanceProps> = ({
  metrics,
  selectedArea,
  onAreaChange,
}) => {
  const [chartMetric, setChartMetric] = React.useState<ChartMetric>("energy");

  const chartData = React.useMemo(() => {
    return metrics.comparisonSeries.map((pt) => {
      if (chartMetric === "energy") {
        return { ...pt, current: pt.currentEnergyKwh, previous: pt.previousEnergyKwh };
      }
      if (chartMetric === "revenue") {
        return { ...pt, current: pt.currentRevenueBdt, previous: pt.previousRevenueBdt };
      }
      return { ...pt, current: pt.currentSessions, previous: pt.previousSessions };
    });
  }, [metrics.comparisonSeries, chartMetric]);

  const sparkEnergy = React.useMemo(
    () => metrics.comparisonSeries.map((p) => ({ v: p.currentEnergyKwh })),
    [metrics.comparisonSeries]
  );
  const sparkRev = React.useMemo(
    () => metrics.comparisonSeries.map((p) => ({ v: p.currentRevenueBdt })),
    [metrics.comparisonSeries]
  );
  const sparkSessions = React.useMemo(
    () => metrics.comparisonSeries.map((p) => ({ v: p.currentSessions })),
    [metrics.comparisonSeries]
  );
  const sparkUtil = React.useMemo(
    () =>
      metrics.comparisonSeries.map((p) => ({
        v: Math.max(8, Math.round(p.currentSessions * 0.9)),
      })),
    [metrics.comparisonSeries]
  );

  const maxAreaRev = Math.max(1, ...metrics.areaBreakdown.map((a) => a.revenueBdt));
  const comparisonSubLabel =
    metrics.rangeKey === "30d"
      ? "Last 15d vs prior 15d"
      : `${metrics.currentWindowLabel} vs ${metrics.previousWindowLabel}`;

  return (
    <section aria-label="Business performance comparison" className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-grid-blue-soft text-grid-blue">
            02
          </span>
          <h2 className="text-[17px] font-extrabold tracking-[-0.025em] text-ink-primary">
            Business Performance
          </h2>
          <span className="text-[12.5px] text-ink-muted hidden sm:inline">
            Momentum versus the prior comparison window
          </span>
        </div>
        <span className="font-mono text-[11px] text-ink-muted">
          {comparisonSubLabel} · Verified records
        </span>
      </div>

      {/* 4 Modern Bento KPI Cards with Live Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Energy */}
        <div className="hairline-card hairline-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-secondary">
              <span className="w-7 h-7 rounded-lg bg-grid-blue-soft text-grid-blue flex items-center justify-center">
                <Zap size={14} />
              </span>
              Energy Delivered
            </span>
            <DeltaBadge value={metrics.energyDeltaPct} />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="font-mono text-[23px] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink-primary">
                {formatEnergy(metrics.energyKwh)}
              </div>
              <div className="mt-1.5 font-mono text-[10.5px] text-ink-muted tabular-nums">
                Prior {formatEnergy(metrics.prevEnergyKwh)}
              </div>
            </div>
            <MiniSparkline data={sparkEnergy} color="#2563eb" id="sp-energy" />
          </div>
        </div>

        {/* Revenue */}
        <div className="hairline-card hairline-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-secondary">
              <span className="w-7 h-7 rounded-lg bg-status-ok-bg text-status-ok flex items-center justify-center">
                <Wallet size={14} />
              </span>
              Charging Revenue
            </span>
            <DeltaBadge value={metrics.revenueDeltaPct} />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="font-mono text-[23px] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink-primary">
                {formatBdt(metrics.revenueBdt)}
              </div>
              <div className="mt-1.5 font-mono text-[10.5px] text-ink-muted tabular-nums">
                Prior {formatBdt(metrics.prevRevenueBdt)}
              </div>
            </div>
            <MiniSparkline data={sparkRev} color="#10b981" id="sp-rev" />
          </div>
        </div>

        {/* Valid Sessions */}
        <div className="hairline-card hairline-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-secondary">
              <span className="w-7 h-7 rounded-lg bg-cyan-500/12 text-grid-cyan flex items-center justify-center">
                <PlugZap size={14} />
              </span>
              Valid Sessions
            </span>
            <DeltaBadge value={metrics.sessionsDeltaPct} />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="font-mono text-[23px] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink-primary">
                {metrics.sessionsCount.toLocaleString()}
              </div>
              <div className="mt-1.5 font-mono text-[10.5px] text-ink-muted tabular-nums">
                {metrics.avgSessionKwh.toFixed(1)} kWh · {Math.round(metrics.avgSessionMin)}m avg
              </div>
            </div>
            <MiniSparkline data={sparkSessions} color="#0891b2" id="sp-ses" />
          </div>
        </div>

        {/* Utilization */}
        <div className="hairline-card hairline-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-secondary">
              <span className="w-7 h-7 rounded-lg bg-indigo-500/12 text-indigo-500 flex items-center justify-center">
                <Gauge size={14} />
              </span>
              Utilization
            </span>
            <DeltaBadge value={metrics.utilizationDeltaPts} suffix=" pts" />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="font-mono text-[23px] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink-primary">
                {metrics.utilizationPct.toFixed(1)}%
              </div>
              <div className="mt-1.5 font-mono text-[10.5px] text-ink-muted tabular-nums">
                {metrics.peakSharePct.toFixed(0)}% in peak 17–21h
              </div>
            </div>
            <MiniSparkline data={sparkUtil} color="#6366f1" id="sp-util" />
          </div>
        </div>
      </div>

      {/* Main Chart (8 cols) + Revenue by Zone (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Dual-Period Overlay Chart */}
        <div className="lg:col-span-8 hairline-card rounded-2xl p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-4 text-[11.5px]">
              <span className="inline-flex items-center gap-2 font-semibold text-ink-primary">
                <span className="w-4 h-[3px] rounded-full bg-gradient-to-r from-[#2563eb] to-[#0891b2] inline-block" />
                Current Period
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-ink-secondary">
                <span className="w-4 border-t-[2px] border-dashed border-slate-prev inline-block" />
                Prior Period
              </span>
            </div>

            <div className="flex items-center bg-surface-sunk p-1 rounded-xl border border-border-hair">
              {(
                [
                  { id: "energy", label: "Energy" },
                  { id: "revenue", label: "Revenue" },
                  { id: "sessions", label: "Sessions" },
                ] as Array<{ id: ChartMetric; label: string }>
              ).map((m) => {
                const active = chartMetric === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChartMetric(m.id)}
                    className={`relative px-3 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="perf-metric-pill"
                        transition={{ type: "spring", stiffness: 520, damping: 38 }}
                        className="absolute inset-0 rounded-lg bg-surface border border-border-hair shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
                      />
                    )}
                    <span className="relative z-10">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full h-[265px] sm:h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gpModernFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.22} />
                    <stop offset="70%" stopColor="#0891b2" stopOpacity={0.05} />
                    <stop offset="100%" stopColor="#0891b2" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gpModernStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#0891b2" />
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
                  tick={{ fill: "var(--gp-ink-muted)", fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--gp-ink-muted)", fontSize: 10.5, fontFamily: "JetBrains Mono, monospace" }}
                  tickFormatter={(v: number) =>
                    chartMetric === "revenue"
                      ? v >= 1000
                        ? `${Math.round(v / 1000)}k`
                        : `${v}`
                      : v >= 1000
                        ? `${(v / 1000).toFixed(1)}k`
                        : `${v}`
                  }
                />
                <Tooltip
                  cursor={{ stroke: "var(--gp-accent)", strokeWidth: 1, strokeDasharray: "4 4", strokeOpacity: 0.5 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const pt = payload[0].payload;
                    const diffPct =
                      pt.previous > 0
                        ? ((pt.current - pt.previous) / pt.previous) * 100
                        : 0;
                    const fmt = (v: number) =>
                      chartMetric === "revenue"
                        ? formatBdtExact(v)
                        : chartMetric === "energy"
                          ? `${Math.round(v).toLocaleString()} kWh`
                          : `${v} sessions`;

                    return (
                      <div className="bg-surface-elevated backdrop-blur-md border border-border-strong rounded-xl px-3.5 py-2.5 shadow-xl text-[11.5px]">
                        <div className="font-mono text-[10px] text-ink-muted mb-1.5">
                          {pt.currentDateLabel} vs {pt.previousDateLabel}
                        </div>
                        <div className="flex items-center justify-between gap-5">
                          <span className="text-grid-blue font-semibold">Current</span>
                          <span className="font-mono font-bold tabular-nums text-ink-primary">
                            {fmt(pt.current)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-5 mt-1">
                          <span className="text-ink-muted">Previous</span>
                          <span className="font-mono tabular-nums text-ink-secondary">
                            {fmt(pt.previous)}
                          </span>
                        </div>
                        <div className="mt-2 pt-1.5 hairline-t flex items-center justify-between gap-5">
                          <span className="text-ink-muted">Change</span>
                          <span
                            className={`font-mono font-bold tabular-nums ${
                              diffPct >= 0 ? "text-status-ok" : "text-status-crit"
                            }`}
                          >
                            {diffPct >= 0 ? "+" : ""}
                            {diffPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="previous"
                  stroke="var(--gp-slate-prev)"
                  strokeWidth={1.7}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3.5, fill: "var(--gp-slate-prev)", stroke: "var(--gp-surface)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="current"
                  stroke="url(#gpModernStroke)"
                  strokeWidth={2.6}
                  fill="url(#gpModernFill)"
                  dot={{ r: 3, fill: "#2563eb", stroke: "var(--gp-surface)", strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: "#0891b2", stroke: "var(--gp-surface)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 pt-2.5 hairline-t text-[10.5px] font-mono text-ink-muted flex items-center justify-between">
            <span>Dec 24 partial window up to 08:30 BST snapshot.</span>
            <span className="hidden sm:inline">Sun–Thu workweek · Fri–Sat weekend</span>
          </div>
        </div>

        {/* Right: Revenue by Zone */}
        <div className="lg:col-span-4 hairline-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-[14px] font-bold tracking-[-0.015em] text-ink-primary">
                  Revenue by Zone
                </h3>
                <p className="text-[11px] text-ink-muted">Click any zone to filter</p>
              </div>
              {selectedArea !== "All" && (
                <button
                  type="button"
                  onClick={() => onAreaChange("All")}
                  className="text-[11px] font-semibold text-grid-blue hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-3">
              {metrics.areaBreakdown.map((area) => {
                const pct = (area.revenueBdt / maxAreaRev) * 100;
                const isSelected = selectedArea === area.area;
                const isDimmed = selectedArea !== "All" && !isSelected;

                return (
                  <button
                    key={area.area}
                    type="button"
                    onClick={() => onAreaChange(isSelected ? "All" : area.area)}
                    className={`w-full text-left group cursor-pointer transition-opacity ${
                      isDimmed ? "opacity-40 hover:opacity-85" : "opacity-100"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                      <span className="flex items-center gap-2 font-semibold text-ink-primary group-hover:text-grid-blue transition-colors">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            area.healthLevel === "critical"
                              ? "bg-status-crit-fill"
                              : area.healthLevel === "warning"
                                ? "bg-status-warn-fill"
                                : "bg-status-ok-fill"
                          }`}
                        />
                        {area.area}
                        <span className="font-mono text-[10px] text-ink-muted font-medium">
                          {area.stationCount}
                        </span>
                      </span>
                      <span className="flex items-center gap-2 font-mono tabular-nums text-[11px]">
                        <span className="font-bold text-ink-primary">
                          {formatBdt(area.revenueBdt)}
                        </span>
                        <span
                          className={`w-[40px] text-right text-[10px] font-bold ${
                            area.revenueDeltaPct >= 0
                              ? "text-status-ok"
                              : "text-status-crit"
                          }`}
                        >
                          {area.revenueDeltaPct >= 0 ? "+" : ""}
                          {area.revenueDeltaPct.toFixed(0)}%
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-surface-sunk rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isSelected
                            ? "bg-gradient-to-r from-[#1d4ed8] to-[#06b6d4]"
                            : "bg-gradient-to-r from-[#2563eb]/85 to-[#0ea5e9]/75 group-hover:from-[#2563eb] group-hover:to-[#0891b2]"
                        }`}
                        style={{ width: `${Math.max(5, pct)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 hairline-t flex items-center justify-between text-[10px] font-mono text-ink-muted">
            <span>Status dot reflects live zone health</span>
            <span>BDT (৳)</span>
          </div>
        </div>
      </div>
    </section>
  );
};
