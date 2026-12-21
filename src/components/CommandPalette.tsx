import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Zap,
  MapPin,
  Sun,
  Moon,
  ShieldAlert,
  Calendar,
  ArrowRight,
  FolderArchive,
  X,
} from "lucide-react";
import type { DateRangeKey, DhakaArea, StationSummary } from "../types/gridpulse";
import { DHAKA_AREAS } from "../data/cleanData";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  stations: StationSummary[];
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onSelectStation: (stationId: string) => void;
  onSelectArea: (area: DhakaArea | "All") => void;
  onSelectRange: (range: DateRangeKey) => void;
  onOpenAudit: () => void;
  onDownloadZip?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  stations,
  theme,
  onToggleTheme,
  onSelectStation,
  onSelectArea,
  onSelectRange,
  onOpenAudit,
  onDownloadZip,
}) => {
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const matchingStations = React.useMemo(() => {
    const base = [...stations].sort((a, b) => b.urgencyScore - a.urgencyScore);
    if (!q) return base.slice(0, 6);
    return base
      .filter(
        (s) =>
          s.station.id.toLowerCase().includes(q) ||
          s.station.name.toLowerCase().includes(q) ||
          s.station.area.toLowerCase().includes(q) ||
          s.primaryIssue.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [stations, q]);

  const matchingAreas = React.useMemo(() => {
    if (!q) return DHAKA_AREAS.slice(0, 4);
    return DHAKA_AREAS.filter((a) => a.toLowerCase().includes(q));
  }, [q]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[4px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick command palette"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-1/2 top-[11vh] -translate-x-1/2 z-50 w-[92vw] max-w-[580px] rounded-2xl bg-surface border border-border-strong shadow-2xl overflow-hidden"
          >
            {/* Input Bar */}
            <div className="flex items-center gap-3 px-4 h-13 hairline-b">
              <Search size={16} className="text-grid-blue shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to station, Dhaka area, or command..."
                className="flex-1 bg-transparent text-[14px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="w-7 h-7 rounded-lg hover:bg-surface-sunk flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            {/* Results Body */}
            <div className="max-h-[420px] overflow-y-auto p-2 space-y-3">
              {/* Quick Actions */}
              {!q && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.08em] text-ink-muted">
                    Quick Actions
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleTheme();
                        onClose();
                      }}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-surface-sunk text-[12.5px] font-medium text-ink-primary transition-colors cursor-pointer text-left"
                    >
                      {theme === "dark" ? (
                        <Sun size={14} className="text-status-warn" />
                      ) : (
                        <Moon size={14} className="text-grid-blue" />
                      )}
                      Switch to {theme === "dark" ? "Light" : "Dark"} mode
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenAudit();
                        onClose();
                      }}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-surface-sunk text-[12.5px] font-medium text-ink-primary transition-colors cursor-pointer text-left"
                    >
                      <ShieldAlert size={14} className="text-status-warn" />
                      Open Anomaly Audit Drawer
                    </button>

                    {(["7d", "14d", "30d"] as DateRangeKey[]).map((rk) => (
                      <button
                        key={rk}
                        type="button"
                        onClick={() => {
                          onSelectRange(rk);
                          onClose();
                        }}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-surface-sunk text-[12.5px] font-medium text-ink-primary transition-colors cursor-pointer text-left"
                      >
                        <Calendar size={14} className="text-ink-muted" />
                        Set window: Last {rk.toUpperCase()}
                      </button>
                    ))}

                    {onDownloadZip && (
                      <button
                        type="button"
                        onClick={() => {
                          onDownloadZip();
                          onClose();
                        }}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-grid-blue-soft text-[12.5px] font-medium text-grid-blue transition-colors cursor-pointer text-left"
                      >
                        <FolderArchive size={14} />
                        Download VS Code (.zip)
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Stations */}
              {matchingStations.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.08em] text-ink-muted">
                    {q ? "Matching Stations" : "Priority Stations"}
                  </div>
                  <div className="space-y-0.5">
                    {matchingStations.map((s) => (
                      <button
                        key={s.station.id}
                        type="button"
                        onClick={() => {
                          onSelectStation(s.station.id);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-surface-sunk transition-colors cursor-pointer text-left group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              s.healthLevel === "critical"
                                ? "bg-status-crit-bg text-status-crit"
                                : s.healthLevel === "warning"
                                  ? "bg-status-warn-bg text-status-warn"
                                  : "bg-status-ok-bg text-status-ok"
                            }`}
                          >
                            <Zap size={13} />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold text-ink-primary truncate group-hover:text-grid-blue transition-colors">
                              {s.station.name}
                            </div>
                            <div className="text-[11px] font-mono text-ink-muted truncate">
                              {s.station.id} · {s.station.area} · {s.onlineConnectors}/{s.totalConnectors} live
                            </div>
                          </div>
                        </div>
                        <ArrowRight
                          size={13}
                          className="text-ink-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Zones */}
              {matchingAreas.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.08em] text-ink-muted">
                    Filter by Dhaka Zone
                  </div>
                  <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                    {!q && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectArea("All");
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-sunk hover:bg-grid-blue-soft hover:text-grid-blue text-[12px] font-medium text-ink-primary transition-colors cursor-pointer"
                      >
                        <MapPin size={12} /> All Dhaka
                      </button>
                    )}
                    {matchingAreas.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => {
                          onSelectArea(area);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-sunk hover:bg-grid-blue-soft hover:text-grid-blue text-[12px] font-medium text-ink-primary transition-colors cursor-pointer"
                      >
                        <MapPin size={12} /> {area}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchingStations.length === 0 && matchingAreas.length === 0 && (
                <div className="py-10 text-center text-[13px] text-ink-muted">
                  No stations or zones matched &ldquo;{query}&rdquo;
                </div>
              )}
            </div>

            <div className="px-4 py-2 hairline-t sub-band flex items-center justify-between text-[10px] font-mono text-ink-muted">
              <span>Press Esc to close</span>
              <span>GridPulse Command · ⌘K</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
