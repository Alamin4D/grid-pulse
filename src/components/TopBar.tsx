import React from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  ShieldAlert,
  SlidersHorizontal,
  Download,
  FolderArchive,
  RotateCcw,
  Search,
  Sun,
  Moon,
} from "lucide-react";
import type { DateRangeKey, DhakaArea } from "../types/gridpulse";
import { DHAKA_AREAS } from "../data/cleanData";

export type DemoViewMode = "ready" | "loading" | "empty" | "error";

interface TopBarProps {
  selectedArea: DhakaArea | "All";
  onAreaChange: (area: DhakaArea | "All") => void;
  rangeKey: DateRangeKey;
  onRangeChange: (key: DateRangeKey) => void;
  anomalyCount: number;
  onOpenAudit: () => void;
  onOpenCommand: () => void;
  onDownloadRawJson: () => void;
  onDownloadProjectZip: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  demoMode: DemoViewMode;
  onDemoModeChange: (mode: DemoViewMode) => void;
  inStationView: boolean;
  onGoOverview: () => void;
}

const RANGE_OPTIONS: Array<{ key: DateRangeKey; label: string }> = [
  { key: "7d", label: "7D" },
  { key: "14d", label: "14D" },
  { key: "30d", label: "30D" },
];

export const TopBar: React.FC<TopBarProps> = ({
  selectedArea,
  onAreaChange,
  rangeKey,
  onRangeChange,
  anomalyCount,
  onOpenAudit,
  onOpenCommand,
  onDownloadRawJson,
  onDownloadProjectZip,
  theme,
  onToggleTheme,
  demoMode,
  onDemoModeChange,
  inStationView,
  onGoOverview,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 glass-topbar">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2.5">
        {/* Brand & Live Context */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onGoOverview}
            className="flex items-center gap-2.5 group focus:outline-none cursor-pointer"
            title="Return to GridPulse Network Overview"
          >
            {/* Modern EV Pulse Mark */}
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563eb] via-[#1d4ed8] to-[#0891b2] flex items-center justify-center shadow-[0_6px_16px_-6px_rgba(37,99,235,0.65)] shrink-0">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 12H7.6L10 6L13.8 18L16.3 12H21"
                  stroke="#FFFFFF"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-status-ok-fill ring-2 ring-canvas live-dot" />
            </div>

            <div className="text-left leading-tight">
              <div className="text-[14.5px] font-extrabold tracking-[-0.03em] text-ink-primary flex items-center gap-1.5">
                GridPulse
                <span className="hidden sm:inline font-mono text-[9.5px] font-semibold px-1.5 py-0.5 rounded-full bg-grid-blue-soft text-grid-blue border border-grid-blue/20">
                  DHK
                </span>
              </div>
              <div className="text-[10.5px] text-ink-muted font-medium flex items-center gap-1.5">
                <span className="hidden sm:inline">Live · Thu, 24 Dec · 08:30 BST</span>
                <span className="sm:hidden">08:30 BST</span>
              </div>
            </div>
          </button>

          {inStationView && (
            <button
              type="button"
              onClick={onGoOverview}
              className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-sunk text-[11.5px] font-medium text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
            >
              Overview
            </button>
          )}
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Quick Search / Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden xl:inline-flex items-center gap-2 h-9 pl-3 pr-2 rounded-xl bg-surface border border-border-hair hover:border-border-strong text-[12px] text-ink-muted hover:text-ink-primary transition-all cursor-pointer shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            title="Search stations & commands (⌘K)"
          >
            <Search size={13} className="text-ink-muted" />
            <span>Quick jump...</span>
            <kbd className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-surface-sunk border border-border-hair text-ink-muted ml-2">
              ⌘K
            </kbd>
          </button>
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command search"
            className="xl:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl bg-surface border border-border-hair hover:border-border-strong text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
          >
            <Search size={14} />
          </button>

          {/* Area Filter Pill */}
          <div className="relative">
            <select
              aria-label="Filter by Dhaka area"
              value={selectedArea}
              onChange={(e) => onAreaChange(e.target.value as DhakaArea | "All")}
              className="appearance-none h-9 pl-3 pr-7 rounded-xl bg-surface border border-border-hair hover:border-border-strong text-[12px] font-semibold text-ink-primary focus:outline-none focus:ring-2 focus:ring-grid-blue/25 cursor-pointer transition-colors"
            >
              <option value="All">All Dhaka</option>
              {DHAKA_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
            <ChevronDown
              size={13}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
          </div>

          {/* Segmented Date Range Picker with Sliding Pill */}
          <div
            role="group"
            aria-label="Date range filter"
            className="flex items-center bg-surface-sunk p-1 rounded-xl border border-border-hair"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = rangeKey === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onRangeChange(opt.key)}
                  className={`relative h-7 px-2.5 rounded-lg font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                    active ? "text-ink-primary" : "text-ink-muted hover:text-ink-primary"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="topbar-range-pill"
                      transition={{ type: "spring", stiffness: 520, damping: 38 }}
                      className="absolute inset-0 rounded-lg bg-surface border border-border-hair shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Data Integrity Audit Pill */}
          <button
            type="button"
            onClick={onOpenAudit}
            className="hidden lg:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-status-warn-bg/80 border border-status-warn/25 hover:border-status-warn/50 text-[12px] font-semibold text-status-warn transition-colors cursor-pointer"
            title="Inspect quarantined anomalies from raw export"
          >
            <ShieldAlert size={13} />
            <span className="font-mono tabular-nums text-[11px]">
              {anomalyCount}
            </span>
            <span className="hidden 2xl:inline">cleaned</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-surface border border-border-hair hover:border-border-strong text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
          >
            {theme === "dark" ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} />}
          </button>
          

          {/* Reviewer Tools Dropdown */}
        </div>
      </div>
    </header>
  );
};
