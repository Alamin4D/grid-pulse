import React from "react";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ShieldAlert, Download, FolderArchive } from "lucide-react";
import type { DateRangeKey, DhakaArea, RawTicket } from "./types/gridpulse";
import { generateRawGridPulseDataset } from "./data/generateRawDataset";
import { cleanGridPulseDataset, computeNetworkMetrics } from "./data/cleanData";
import { downloadProjectZip } from "./utils/downloadSourceBundle";
import { TopBar, type DemoViewMode } from "./components/TopBar";
import { BriefingMasthead } from "./components/BriefingMasthead";
import { PriorityQueue } from "./components/PriorityQueue";
import { DhakaGridMap } from "./components/DhakaGridMap";
import { BusinessPerformance } from "./components/BusinessPerformance";
import { DemandCapacitySection } from "./components/DemandCapacitySection";
import { StationDetailView } from "./components/StationDetailView";
import { AnomalyAuditDrawer } from "./components/AnomalyAuditDrawer";
import { CommandPalette } from "./components/CommandPalette";
import {
  DashboardEmptyState,
  DashboardErrorState,
  DashboardLoadingState,
} from "./components/DashboardStates";

export function App() {
  const { rawDataset, cleaned } = React.useMemo(() => {
    const raw = generateRawGridPulseDataset();
    return { rawDataset: raw, cleaned: cleanGridPulseDataset(raw) };
  }, []);

  const [theme, setTheme] = React.useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    const saved = window.localStorage.getItem("gridpulse-theme");
    return saved === "dark" ? "dark" : "light";
  });

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("gridpulse-theme", theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const [tickets, setTickets] = React.useState<RawTicket[]>(cleaned.tickets);
  const [selectedArea, setSelectedArea] = React.useState<DhakaArea | "All">("All");
  const [rangeKey, setRangeKey] = React.useState<DateRangeKey>("7d");
  const [selectedStationId, setSelectedStationId] = React.useState<string | null>(null);
  const [highlightedStationId, setHighlightedStationId] = React.useState<string | null>(null);
  const [auditOpen, setAuditOpen] = React.useState(false);
  const [commandOpen, setCommandOpen] = React.useState(false);
  const [demoMode, setDemoMode] = React.useState<DemoViewMode>("ready");
  const [toast, setToast] = React.useState<string | null>(null);

  // Global Cmd/Ctrl + K command palette shortcut
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showToast = React.useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const metrics = React.useMemo(
    () => computeNetworkMetrics(cleaned, tickets, rangeKey, selectedArea),
    [cleaned, tickets, rangeKey, selectedArea]
  );

  const fullNetworkMetrics = React.useMemo(
    () => computeNetworkMetrics(cleaned, tickets, rangeKey, "All"),
    [cleaned, tickets, rangeKey]
  );

  const activeStationSummary = React.useMemo(() => {
    if (!selectedStationId) return null;
    return (
      fullNetworkMetrics.stationSummaries.find(
        (s) => s.station.id === selectedStationId
      ) ?? null
    );
  }, [selectedStationId, fullNetworkMetrics.stationSummaries]);

  const handleSelectStation = React.useCallback((stationId: string) => {
    setSelectedStationId(stationId);
    setDemoMode("ready");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleGoOverview = React.useCallback(() => {
    setSelectedStationId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleDispatchTicket = React.useCallback(
    (ticketId: string, technician: string) => {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, assignedTo: technician, status: "en_route", etaMinutes: 28 }
            : t
        )
      );
      showToast(`Dispatched ${technician} to ${ticketId} (ETA 28m)`);
    },
    [showToast]
  );

  const handleResolveTicket = React.useCallback(
    (ticketId: string) => {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status: "resolved", etaMinutes: 0 } : t
        )
      );
      showToast(`Marked ticket ${ticketId} as resolved`);
    },
    [showToast]
  );

  const handleDownloadRawJson = React.useCallback(() => {
    const blob = new Blob([JSON.stringify(rawDataset, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gridpulse-data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Downloaded raw gridpulse-data.json export");
  }, [rawDataset, showToast]);

  const handleDownloadProjectZip = React.useCallback(() => {
    downloadProjectZip("gridpulse-dashboard-vscode.zip");
    showToast("Downloaded modernized gridpulse-dashboard-vscode.zip");
  }, [showToast]);

  const handleJumpToQueue = React.useCallback(() => {
    document
      .getElementById("dispatch-queue")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleInspectTopCritical = React.useCallback(() => {
    const top = metrics.priorityQueue[0];
    if (top) handleSelectStation(top.station.id);
  }, [metrics.priorityQueue, handleSelectStation]);

  const handleResetFilters = React.useCallback(() => {
    setSelectedArea("All");
    setRangeKey("7d");
    setDemoMode("ready");
  }, []);

  const handleRetryError = React.useCallback(() => {
    setDemoMode("loading");
    window.setTimeout(() => {
      setDemoMode("ready");
      showToast("Telemetry sync restored");
    }, 850);
  }, [showToast]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col text-ink-primary">
        <TopBar
          selectedArea={selectedArea}
          onAreaChange={(area) => {
            setSelectedArea(area);
            if (demoMode === "empty") setDemoMode("ready");
          }}
          rangeKey={rangeKey}
          onRangeChange={(k) => {
            setRangeKey(k);
            if (demoMode === "empty") setDemoMode("ready");
          }}
          anomalyCount={cleaned.anomalies.length}
          onOpenAudit={() => setAuditOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
          onDownloadRawJson={handleDownloadRawJson}
          onDownloadProjectZip={handleDownloadProjectZip}
          theme={theme}
          onToggleTheme={toggleTheme}
          demoMode={demoMode}
          onDemoModeChange={(m) => {
            setDemoMode(m);
            if (m !== "ready") setSelectedStationId(null);
          }}
          inStationView={Boolean(activeStationSummary)}
          onGoOverview={handleGoOverview}
        />

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <AnimatePresence mode="wait">
            {demoMode === "loading" ? (
              <motion.div
                key="state-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <DashboardLoadingState />
              </motion.div>
            ) : demoMode === "empty" ? (
              <motion.div
                key="state-empty"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <DashboardEmptyState onReset={handleResetFilters} />
              </motion.div>
            ) : demoMode === "error" ? (
              <motion.div
                key="state-error"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <DashboardErrorState onRetry={handleRetryError} />
              </motion.div>
            ) : activeStationSummary ? (
              <motion.div
                key={`station-${activeStationSummary.station.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <StationDetailView
                  summary={activeStationSummary}
                  cleaned={cleaned}
                  rangeKey={rangeKey}
                  tickets={tickets}
                  onBack={handleGoOverview}
                  onDispatchTicket={handleDispatchTicket}
                  onResolveTicket={handleResolveTicket}
                />
              </motion.div>
            ) : (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                {/* Q1 Verdict Masthead */}
                <BriefingMasthead
                  metrics={metrics}
                  selectedArea={selectedArea}
                  onJumpToQueue={handleJumpToQueue}
                  onInspectTopCritical={handleInspectTopCritical}
                  onResetArea={() => setSelectedArea("All")}
                />

                {/* Band 1: Priority Queue + Dhaka Corridor Map */}
                <section
                  aria-label="Live dispatch queue and Dhaka network map"
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
                >
                  <div className="lg:col-span-7">
                    <PriorityQueue
                      priorityQueue={metrics.priorityQueue}
                      allStations={metrics.stationSummaries}
                      snapshotMs={cleaned.snapshotMs}
                      onSelectStation={handleSelectStation}
                      highlightedStationId={highlightedStationId}
                      onHoverStation={setHighlightedStationId}
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <DhakaGridMap
                      stations={metrics.stationSummaries}
                      allNetworkStations={fullNetworkMetrics.stationSummaries}
                      selectedArea={selectedArea}
                      onAreaChange={setSelectedArea}
                      onSelectStation={handleSelectStation}
                      highlightedStationId={highlightedStationId}
                      onHoverStation={setHighlightedStationId}
                    />
                  </div>
                </section>

                {/* Band 2: Business Performance */}
                <BusinessPerformance
                  metrics={metrics}
                  selectedArea={selectedArea}
                  onAreaChange={setSelectedArea}
                />

                {/* Band 3: Demand Heatmap & Capacity Spectrum */}
                <DemandCapacitySection
                  metrics={metrics}
                  onSelectStation={handleSelectStation}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="hairline-t sub-band mt-10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-[11px] font-mono text-ink-muted">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>GridPulse Operations · 40 Dhaka EV stations</span>
              <span className="hidden sm:inline">·</span>
              <button
                type="button"
                onClick={() => setAuditOpen(true)}
                className="inline-flex items-center gap-1 text-ink-secondary hover:text-status-warn transition-colors cursor-pointer"
              >
                <ShieldAlert size={11} />
                {cleaned.anomalies.length} anomalies cleaned
              </button>
              <span className="hidden sm:inline">·</span>
              <button
                type="button"
                onClick={handleDownloadRawJson}
                className="inline-flex items-center gap-1 text-ink-secondary hover:text-grid-blue transition-colors cursor-pointer"
              >
                <Download size={11} />
                Export JSON
              </button>
              <span className="hidden sm:inline">·</span>
              <button
                type="button"
                onClick={handleDownloadProjectZip}
                className="inline-flex items-center gap-1 text-grid-blue hover:opacity-80 font-semibold transition-opacity cursor-pointer"
              >
                <FolderArchive size={11} />
                Download VS Code (.zip)
              </button>
            </div>
            <div>ASR Tech Ltd · Frontend Engineering Intern Assessment</div>
          </div>
        </footer>

        {/* Command Palette (⌘K) */}
        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          stations={fullNetworkMetrics.stationSummaries}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSelectStation={handleSelectStation}
          onSelectArea={(area) => {
            setSelectedArea(area);
            if (demoMode === "empty") setDemoMode("ready");
          }}
          onSelectRange={(rk) => {
            setRangeKey(rk);
            if (demoMode === "empty") setDemoMode("ready");
          }}
          onOpenAudit={() => setAuditOpen(true)}
          onDownloadZip={handleDownloadProjectZip}
        />

        {/* Data Hygiene Audit Drawer */}
        <AnomalyAuditDrawer
          open={auditOpen}
          onClose={() => setAuditOpen(false)}
          cleaned={cleaned}
          onJumpToStation={handleSelectStation}
        />

        {/* Action Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="fixed bottom-5 right-5 z-50 bg-ink-primary text-canvas text-[12.5px] font-semibold px-4 py-2.5 rounded-xl shadow-2xl border border-border-strong flex items-center gap-2"
            >
              <CheckCircle2 size={15} className="text-status-ok-fill shrink-0" />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
