import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Search, Clock, UserX, CheckCircle2 } from "lucide-react";
import type { CleanedCharger, StationSummary } from "../types/gridpulse";

interface PriorityQueueProps {
  priorityQueue: StationSummary[];
  allStations: StationSummary[];
  snapshotMs: number;
  onSelectStation: (stationId: string) => void;
  highlightedStationId: string | null;
  onHoverStation: (stationId: string | null) => void;
}

function connectorTickColor(c: CleanedCharger): string {
  switch (c.derivedStatus) {
    case "charging":
      return "bg-grid-blue shadow-[0_0_6px_rgba(37,99,235,0.4)]";
    case "available":
      return "bg-status-ok-fill";
    case "stale_heartbeat":
      return "bg-status-warn-fill";
    case "faulted":
    case "offline":
      return "bg-status-crit-fill";
    case "maintenance":
      return "bg-slate-prev/70";
  }
}

function connectorTitle(c: CleanedCharger): string {
  const statusMap: Record<CleanedCharger["derivedStatus"], string> = {
    charging: "Charging",
    available: "Available",
    stale_heartbeat: `Suspected offline (${c.hoursSinceHeartbeat.toFixed(1)}h silent)`,
    faulted: `Faulted${c.activeFault ? `: ${c.activeFault.title}` : ""}`,
    offline: "Offline",
    maintenance: "Maintenance",
  };
  return `${c.label} (${c.maxKw}kW) — ${statusMap[c.derivedStatus]}`;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const PriorityQueue: React.FC<PriorityQueueProps> = ({
  priorityQueue,
  allStations,
  snapshotMs,
  onSelectStation,
  highlightedStationId,
  onHoverStation,
}) => {
  const [tab, setTab] = React.useState<"attention" | "all">("attention");
  const [search, setSearch] = React.useState("");

  const baseList = tab === "attention" ? priorityQueue : allStations;
  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return baseList;
    return baseList.filter(
      (s) =>
        s.station.id.toLowerCase().includes(q) ||
        s.station.name.toLowerCase().includes(q) ||
        s.station.area.toLowerCase().includes(q) ||
        s.primaryIssue.toLowerCase().includes(q)
    );
  }, [baseList, search]);

  return (
    <div
      id="dispatch-queue"
      className="hairline-card rounded-2xl flex flex-col h-full overflow-hidden"
    >
      {/* Header & Controls */}
      <div className="px-5 py-4 hairline-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink-primary">
            Dispatch Queue
          </h2>

          <div className="flex items-center bg-surface-sunk p-1 rounded-xl border border-border-hair">
            {(
              [
                {
                  id: "attention" as const,
                  label: "Needs Attention",
                  count: priorityQueue.length,
                  countCls: "text-status-crit",
                },
                {
                  id: "all" as const,
                  label: "All",
                  count: allStations.length,
                  countCls: "text-ink-muted",
                },
              ]
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
                    active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="queue-tab-pill"
                      transition={{ type: "spring", stiffness: 520, damping: 38 }}
                      className="absolute inset-0 rounded-lg bg-surface border border-border-hair shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    {item.label}
                    <span className={`font-mono tabular-nums text-[10.5px] font-bold ${item.countCls}`}>
                      {item.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full sm:w-52">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter station or code..."
            className="w-full h-8.5 pl-8.5 pr-3 rounded-xl bg-surface-sunk/70 border border-border-hair focus:bg-surface focus:border-grid-blue focus:outline-none text-[12px] text-ink-primary placeholder:text-ink-muted transition-all"
          />
        </div>
      </div>

      {/* Scrollable Table */}
      <div className="flex-1 overflow-x-auto max-h-[430px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            {tab === "attention" && search === "" ? (
              <>
                <CheckCircle2 size={28} className="mx-auto text-status-ok mb-2.5" />
                <div className="text-[14px] font-bold text-ink-primary">
                  Zero stations require dispatch
                </div>
                <p className="mt-1 text-[12px] text-ink-muted">
                  All connectors in this zone have fresh heartbeats and zero active faults.
                </p>
              </>
            ) : (
              <>
                <div className="text-[14px] font-bold text-ink-primary">
                  No matching stations
                </div>
                <p className="mt-1 text-[12px] text-ink-muted">
                  Try clearing your search query or switching to the All tab.
                </p>
              </>
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[580px]">
            <thead className="sticky top-0 z-10 table-head-surface hairline-b">
              <tr className="text-[10px] font-mono uppercase tracking-[0.07em] text-ink-muted">
                <th className="py-2.5 pl-5 pr-2 font-semibold w-[76px]">Tier</th>
                <th className="py-2.5 px-2 font-semibold">Station / Issue</th>
                <th className="py-2.5 px-2 font-semibold w-[108px]">Bays</th>
                <th className="py-2.5 px-2 font-semibold w-[144px]">Dispatch</th>
                <th className="py-2.5 pl-2 pr-5 font-semibold text-right w-[86px]">Urgency</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const isHighlighted = highlightedStationId === s.station.id;
                const openTkt = s.openTickets[0] ?? null;
                const isOverdue = openTkt ? Date.parse(openTkt.slaDueAt) < snapshotMs : false;

                return (
                  <tr
                    key={s.station.id}
                    onClick={() => onSelectStation(s.station.id)}
                    onMouseEnter={() => onHoverStation(s.station.id)}
                    onMouseLeave={() => onHoverStation(null)}
                    className={`hairline-b last:border-b-0 cursor-pointer transition-colors group ${
                      isHighlighted
                        ? "bg-grid-blue-soft/80"
                        : "hover:bg-surface-sunk/55"
                    }`}
                  >
                    {/* Tier pill */}
                    <td className="py-3.5 pl-5 pr-2 align-middle">
                      {s.urgencyTier === "P1" ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-status-crit-bg text-status-crit font-mono text-[10px] font-bold border border-status-crit/25">
                          <span className="w-1.5 h-1.5 rounded-full bg-status-crit-fill live-dot" />
                          P1
                        </span>
                      ) : s.urgencyTier === "P2" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-status-warn-bg text-status-warn font-mono text-[10px] font-bold border border-status-warn/25">
                          P2
                        </span>
                      ) : s.urgencyTier === "P3" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-sunk text-ink-secondary font-mono text-[10px] font-semibold border border-border-hair">
                          P3
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-status-ok-bg text-status-ok font-mono text-[10px] font-semibold">
                          OK
                        </span>
                      )}
                    </td>

                    {/* Station + Primary Issue */}
                    <td className="py-3.5 px-2 align-middle">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10.5px] font-semibold px-1.5 py-0.5 rounded-md bg-surface-sunk text-ink-muted">
                          {s.station.id.replace("DHK-", "")}
                        </span>
                        <span className="text-[13.5px] font-bold text-ink-primary group-hover:text-grid-blue transition-colors truncate">
                          {s.station.name}
                        </span>
                      </div>
                      <div
                        className={`mt-1 text-[12px] truncate max-w-[340px] ${
                          s.urgencyTier === "P1"
                            ? "text-status-crit font-medium"
                            : s.urgencyTier === "OK"
                              ? "text-ink-muted"
                              : "text-ink-secondary"
                        }`}
                      >
                        {s.primaryIssue}
                      </div>
                    </td>

                    {/* Modern Connector Pill Barcode */}
                    <td className="py-3.5 px-2 align-middle">
                      <div
                        className="flex items-center gap-1"
                        aria-label={`${s.onlineConnectors} of ${s.totalConnectors} online`}
                      >
                        {s.chargers.map((c) => (
                          <span
                            key={c.id}
                            title={connectorTitle(c)}
                            className={`w-[7px] h-[18px] rounded-full transition-transform group-hover:scale-y-105 ${connectorTickColor(c)}`}
                          />
                        ))}
                        <span className="ml-1.5 font-mono text-[11px] font-semibold tabular-nums text-ink-secondary">
                          {s.onlineConnectors}/{s.totalConnectors}
                        </span>
                      </div>
                    </td>

                    {/* Ticket Dispatch Avatar Chip */}
                    <td className="py-3.5 px-2 align-middle">
                      {openTkt ? (
                        <div className="flex items-center gap-2">
                          {openTkt.assignedTo === null ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-status-crit-bg text-status-crit text-[10.5px] font-semibold border border-status-crit/20">
                              <UserX size={11} />
                              Unassigned
                            </span>
                          ) : (
                            <>
                              <span className="w-6 h-6 rounded-full bg-grid-blue-soft text-grid-blue font-mono text-[9.5px] font-bold flex items-center justify-center border border-grid-blue/20 shrink-0">
                                {initialsOf(openTkt.assignedTo)}
                              </span>
                              <div className="text-[11px] leading-tight min-w-0">
                                <div className="font-semibold text-ink-primary truncate">
                                  {openTkt.assignedTo.split(" ")[0]}
                                </div>
                                <div className="text-[10px] font-mono text-ink-muted">
                                  {openTkt.status === "en_route"
                                    ? `ETA ${openTkt.etaMinutes ?? "?"}m`
                                    : openTkt.status === "on_site"
                                      ? "On site"
                                      : isOverdue
                                        ? "SLA overdue"
                                        : "Queued"}
                                </div>
                              </div>
                            </>
                          )}
                          {openTkt.assignedTo !== null && isOverdue && (
                            <Clock size={11} className="text-status-crit shrink-0" />
                          )}
                        </div>
                      ) : s.staleConnectors > 0 ? (
                        <span className="text-[11px] text-status-warn font-semibold">
                          Verify heartbeat
                        </span>
                      ) : (
                        <span className="text-[11px] text-ink-muted">—</span>
                      )}
                    </td>

                    {/* Urgency score mini bar + arrow */}
                    <td className="py-3.5 pl-2 pr-5 align-middle text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        <div className="w-10 hidden sm:flex flex-col items-end gap-1">
                          <span
                            className={`font-mono text-[11.5px] font-bold tabular-nums leading-none ${
                              s.urgencyScore >= 55
                                ? "text-status-crit"
                                : s.urgencyScore >= 22
                                  ? "text-status-warn"
                                  : "text-ink-muted"
                            }`}
                          >
                            {s.urgencyScore}
                          </span>
                          <div className="w-full h-1 rounded-full bg-surface-sunk overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                s.urgencyScore >= 55
                                  ? "bg-status-crit-fill"
                                  : s.urgencyScore >= 22
                                    ? "bg-status-warn-fill"
                                    : "bg-status-ok-fill"
                              }`}
                              style={{ width: `${Math.min(100, Math.max(8, s.urgencyScore))}%` }}
                            />
                          </div>
                        </div>
                        <span className="sm:hidden font-mono text-[12px] font-bold tabular-nums text-ink-primary">
                          {s.urgencyScore}
                        </span>
                        <ArrowRight
                          size={13}
                          className="text-ink-muted opacity-50 group-hover:opacity-100 group-hover:text-grid-blue group-hover:translate-x-0.5 transition-all"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer Legend */}
      <div className="px-5 py-2.5 hairline-t sub-band flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-ink-muted">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-2.5 rounded-full bg-status-ok-fill inline-block" /> Live
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-2.5 rounded-full bg-grid-blue inline-block" /> Charging
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-2.5 rounded-full bg-status-warn-fill inline-block" /> Stale
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-2.5 rounded-full bg-status-crit-fill inline-block" /> Down
          </span>
        </div>
        <span>Weighted by severity, duration, SLA & demand</span>
      </div>
    </div>
  );
};
