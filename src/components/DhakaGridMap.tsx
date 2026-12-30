import React from "react";
import { motion } from "framer-motion";
import type { DhakaArea, StationSummary } from "../types/gridpulse";
import { DHAKA_AREAS } from "../data/cleanData";

interface DhakaGridMapProps {
  stations: StationSummary[];
  allNetworkStations: StationSummary[];
  selectedArea: DhakaArea | "All";
  onAreaChange: (area: DhakaArea | "All") => void;
  onSelectStation: (stationId: string) => void;
  highlightedStationId: string | null;
  onHoverStation: (stationId: string | null) => void;
}

const ZONE_LABELS: Array<{ area: DhakaArea; x: number; y: number }> = [
  { area: "Uttara", x: 42, y: 6.5 },
  { area: "Mirpur", x: 20, y: 31 },
  { area: "Bashundhara", x: 80, y: 14 },
  { area: "Banani", x: 48, y: 30.5 },
  { area: "Gulshan", x: 70, y: 46 },
  { area: "Mohakhali", x: 44, y: 54 },
  { area: "Dhanmondi", x: 25, y: 74 },
  { area: "Motijheel", x: 64, y: 94 },
];

function demandFill(utilPct: number): string {
  if (utilPct >= 62) return "#1d4ed8";
  if (utilPct >= 46) return "#2563eb";
  if (utilPct >= 30) return "#0891b2";
  if (utilPct >= 18) return "#38bdf8";
  return "#94a3b8";
}

export const DhakaGridMap: React.FC<DhakaGridMapProps> = ({
  allNetworkStations,
  selectedArea,
  onAreaChange,
  onSelectStation,
  highlightedStationId,
  onHoverStation,
}) => {
  const [mode, setMode] = React.useState<"health" | "demand">("health");
  const [hovered, setHovered] = React.useState<StationSummary | null>(null);

  const activeHover = React.useMemo(() => {
    if (hovered) return hovered;
    if (highlightedStationId) {
      return (
        allNetworkStations.find((s) => s.station.id === highlightedStationId) ?? null
      );
    }
    return null;
  }, [hovered, highlightedStationId, allNetworkStations]);

  return (
    <div className="hairline-card rounded-2xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 hairline-b flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink-primary">
            Dhaka Corridor Grid
          </h2>
          <p className="text-[11px] text-ink-muted">
            Interactive spatial topology · 40 EV hubs
          </p>
        </div>

        <div className="flex items-center bg-surface-sunk p-1 rounded-xl border border-border-hair">
          {(["health", "demand"] as const).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`relative px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                  active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="map-mode-pill"
                    transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    className="absolute inset-0 rounded-lg bg-surface border border-border-hair shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
                  />
                )}
                <span className="relative z-10">{m}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Schematic SVG Map */}
      <div
        className="relative flex-1 min-h-[320px] flex items-center justify-center p-2 overflow-hidden transition-colors"
        style={{ backgroundColor: "var(--gp-map-bg)" }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full max-h-[395px] select-none"
          role="img"
          aria-label="Schematic map of 40 EV charging stations across Dhaka"
        >
          <defs>
            <pattern id="dhk-grid-modern" width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="0.6" cy="0.6" r="0.28" fill="var(--gp-map-dot)" />
            </pattern>
            <radialGradient id="dhk-center-glow" cx="52%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="100" height="100" fill="url(#dhk-grid-modern)" />
          <rect x="0" y="0" width="100" height="100" fill="url(#dhk-center-glow)" />

          {/* Hatirjheel / Gulshan Lake */}
          <path
            d="M52,51 Q57,52 60,49 Q63,46 66,43 Q65,47 61,51 Q56,55 51,54 Z"
            fill="var(--gp-map-lake)"
            stroke="var(--gp-map-lake-stroke)"
            strokeWidth="0.35"
          />

          {/* Subtle concentric distance rings */}
          <circle
            cx="50"
            cy="46"
            r="22"
            fill="none"
            stroke="var(--gp-map-road)"
            strokeWidth="0.25"
            strokeDasharray="1.2 1.8"
          />
          <circle
            cx="50"
            cy="46"
            r="40"
            fill="none"
            stroke="var(--gp-map-road)"
            strokeWidth="0.25"
            strokeDasharray="1.2 2.2"
          />

          {/* Transit Corridor Spines */}
          <path
            d="M52,7 L48,16 L49,42 L48,50 L49,64 L55,78 L59,84"
            fill="none"
            stroke="var(--gp-map-road)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M85,19 L73,26 L69,33 L65,36 L62,44 L69,80"
            fill="none"
            stroke="var(--gp-map-road)"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M34,10 L26,26 L28,36 L33,46 L35,63 L34,74 L55,78"
            fill="none"
            stroke="var(--gp-map-road)"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M36,32 L52,38 L65,36 L81,31"
            fill="none"
            stroke="var(--gp-map-road)"
            strokeWidth="0.7"
            strokeDasharray="1.8 1.6"
          />

          {/* Zone Labels */}
          {ZONE_LABELS.map((z) => {
            const isSelected = selectedArea === z.area;
            const isMuted = selectedArea !== "All" && !isSelected;
            return (
              <g
                key={z.area}
                className="cursor-pointer"
                onClick={() => onAreaChange(isSelected ? "All" : z.area)}
              >
                <text
                  x={z.x}
                  y={z.y}
                  textAnchor="middle"
                  className="font-mono uppercase transition-opacity"
                  style={{
                    fontSize: "2.35px",
                    letterSpacing: "0.22px",
                    fontWeight: isSelected ? 700 : 600,
                    fill: isSelected ? "var(--gp-accent)" : "var(--gp-ink-muted)",
                    opacity: isMuted ? 0.35 : 0.92,
                  }}
                >
                  {z.area}
                </text>
              </g>
            );
          })}

          {/* Station Nodes */}
          {allNetworkStations.map((s) => {
            const inArea = selectedArea === "All" || s.station.area === selectedArea;
            const isHl =
              highlightedStationId === s.station.id ||
              hovered?.station.id === s.station.id;

            let fill = "#10b981";
            let radius = 1.65;
            if (mode === "health") {
              if (s.healthLevel === "critical") {
                fill = "#f43f5e";
                radius = 2.2;
              } else if (s.healthLevel === "warning") {
                fill = "#f59e0b";
                radius = 1.85;
              }
            } else {
              fill = demandFill(s.utilizationPct);
              radius = 1.35 + (s.utilizationPct / 100) * 1.5;
            }

            const finalR = isHl ? radius + 0.85 : radius;

            return (
              <g
                key={s.station.id}
                transform={`translate(${s.station.mapX}, ${s.station.mapY})`}
                className="cursor-pointer"
                style={{ opacity: inArea ? 1 : 0.2 }}
                onClick={() => onSelectStation(s.station.id)}
                onMouseEnter={() => {
                  setHovered(s);
                  onHoverStation(s.station.id);
                }}
                onMouseLeave={() => {
                  setHovered(null);
                  onHoverStation(null);
                }}
              >
                {mode === "health" && s.healthLevel === "critical" && inArea && (
                  <circle
                    r={2.2}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="0.65"
                    className="critical-pulse"
                    style={{ transformOrigin: "0px 0px" }}
                  />
                )}

                {isHl && (
                  <circle
                    r={finalR + 1.2}
                    fill="none"
                    stroke="var(--gp-accent)"
                    strokeWidth="0.6"
                  />
                )}

                <circle r={finalR + 0.45} fill="var(--gp-map-halo)" />
                <circle r={finalR} fill={fill} />
                <circle r={4.3} fill="transparent" />
              </g>
            );
          })}

          {/* North indicator */}
          <g transform="translate(92, 9)" opacity="0.55">
            <text
              x="0"
              y="0"
              textAnchor="middle"
              style={{ fontSize: "2.3px", fontWeight: 700, fill: "var(--gp-ink-muted)" }}
              className="font-mono"
            >
              N
            </text>
            <path d="M0,1.2 L0,5.2" stroke="var(--gp-ink-muted)" strokeWidth="0.45" />
            <path d="M-0.9,2.5 L0,1.1 L0.9,2.5" fill="none" stroke="var(--gp-ink-muted)" strokeWidth="0.45" />
          </g>
        </svg>
        

        {/* Glass Hover Inspector */}
        {activeHover && (
          <div className="pointer-events-none absolute left-3 bottom-3 right-3 sm:right-auto sm:min-w-[240px] bg-surface-elevated backdrop-blur-md border border-border-strong rounded-xl px-3.5 py-2.5 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-ink-muted">
                {activeHover.station.id} · {activeHover.station.area}
              </span>
              <span
                className={`font-mono text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                  activeHover.healthLevel === "critical"
                    ? "bg-status-crit-bg text-status-crit"
                    : activeHover.healthLevel === "warning"
                      ? "bg-status-warn-bg text-status-warn"
                      : "bg-status-ok-bg text-status-ok"
                }`}
              >
                {activeHover.healthLevel}
              </span>
            </div>
            <div className="text-[12.5px] font-bold text-ink-primary mt-1">
              {activeHover.station.name}
            </div>
            <div className="mt-1 flex items-center gap-3 font-mono text-[10.5px] text-ink-secondary tabular-nums">
              <span>
                Bays: <strong className="text-ink-primary">{activeHover.onlineConnectors}/{activeHover.totalConnectors}</strong>
              </span>
              <span>
                Load: <strong className="text-ink-primary">{Math.round(activeHover.utilizationPct)}%</strong>
              </span>
              <span>
                Faults: <strong className="text-ink-primary">{activeHover.activeFaults.length}</strong>
              </span>
            </div>
          </div>
        )}
      </div>
      

      {/* Quick Zone Filter Pills */}
      <div className="px-4 py-2.5 hairline-t sub-band flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => onAreaChange("All")}
          className={`shrink-0 px-2.5 py-1 rounded-lg font-mono text-[10px] font-semibold transition-colors cursor-pointer ${
            selectedArea === "All"
              ? "bg-ink-primary text-canvas"
              : "bg-surface text-ink-secondary border border-border-hair hover:text-ink-primary"
          }`}
        >
          All
        </button>
        {DHAKA_AREAS.map((area) => {
          const active = selectedArea === area;
          return (
            <button
              key={area}
              type="button"
              onClick={() => onAreaChange(active ? "All" : area)}
              className={`shrink-0 px-2 py-1 rounded-lg font-mono text-[10px] font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-grid-blue text-white"
                  : "bg-surface text-ink-secondary border border-border-hair hover:text-ink-primary"
              }`}
            >
              {area}
            </button>
          );
        })}
      </div>

      {/* Legend Footer */}
      <div className="px-5 py-2 hairline-t sub-band flex items-center justify-between text-[10px] font-mono text-ink-muted">
        {mode === "health" ? (
          <div className="flex items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-status-crit-fill" /> Critical
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-status-warn-fill" /> Warning
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-status-ok-fill" /> Healthy
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <span>Idle</span>
            <span className="w-2.5 h-2 rounded-full bg-[#94a3b8]" />
            <span className="w-2.5 h-2 rounded-full bg-[#38bdf8]" />
            <span className="w-2.5 h-2 rounded-full bg-[#0891b2]" />
            <span className="w-2.5 h-2 rounded-full bg-[#2563eb]" />
            <span className="w-2.5 h-2 rounded-full bg-[#1d4ed8]" />
            <span>Peak</span>
          </div>
        )}
        <span>Schematic · Not to scale</span>
      </div>
    </div>
  );
};
