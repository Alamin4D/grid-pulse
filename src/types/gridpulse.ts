export type DhakaArea =
  | "Gulshan"
  | "Banani"
  | "Dhanmondi"
  | "Uttara"
  | "Mirpur"
  | "Motijheel"
  | "Mohakhali"
  | "Bashundhara";

export type ConnectorType = "CCS2" | "CHAdeMO" | "Type-2";

export type RawChargerStatus =
  | "available"
  | "charging"
  | "faulted"
  | "offline"
  | "maintenance";

export type DerivedChargerStatus =
  | "available"
  | "charging"
  | "faulted"
  | "offline"
  | "stale_heartbeat"
  | "maintenance";

export type StationHealthLevel = "critical" | "warning" | "healthy";

export type DateRangeKey = "7d" | "14d" | "30d";

export type FaultSeverity = "critical" | "major" | "minor";

export type TicketStatus = "open" | "en_route" | "on_site" | "resolved";

export interface RawStation {
  id: string;
  name: string;
  area: DhakaArea;
  address: string;
  siteType: "Commercial Hub" | "Highway Corridor" | "Retail Plaza" | "Residential" | "Transit Depot";
  /** Relative map coordinates in normalized [0..100, 0..100] schematic Dhaka plane */
  mapX: number;
  mapY: number;
  gridFeeder: string;
  commissionedDate: string;
  tariffBdtPerKwh: number;
  /** Demand profile multiplier (0.25 = quiet, 1.45 = congested hotspot) */
  demandProfile?: number;
}

export interface RawCharger {
  id: string;
  stationId: string;
  label: string;
  connectorType: ConnectorType;
  maxKw: number;
  status: RawChargerStatus;
  lastHeartbeat: string; // ISO string
  firmwareVersion: string;
  installDate: string;
}

export interface RawSession {
  id: string;
  stationId: string;
  chargerId: string;
  startTime: string;
  endTime: string;
  energyKwh: number;
  revenueBdt: number;
  status: "completed" | "interrupted" | "error";
  vehicleClass: "Sedan" | "SUV" | "Ride-Share EV" | "Fleet Van";
  paymentMethod: "bKash" | "Card" | "Fleet Account" | "Nagad";
  ingestedAt: string;
}

export interface RawFault {
  id: string;
  stationId: string;
  chargerId: string;
  code: string;
  title: string;
  severity: FaultSeverity;
  startedAt: string;
  resolvedAt: string | null;
  description: string;
}

export interface RawTicket {
  id: string;
  faultId: string;
  stationId: string;
  priority: "P1" | "P2" | "P3";
  status: TicketStatus;
  assignedTo: string | null;
  createdAt: string;
  slaDueAt: string;
  etaMinutes: number | null;
  notes: string;
}

export interface RawGridPulseDataset {
  exportedAt: string;
  snapshotDate: string; // "2026-12-24T08:30:00+06:00"
  currency: "BDT";
  timezone: "Asia/Dhaka";
  stations: RawStation[];
  chargers: RawCharger[];
  sessions: RawSession[];
  faults: RawFault[];
  tickets: RawTicket[];
}

export type AnomalyCategory =
  | "duplicate_session"
  | "negative_or_zero_energy"
  | "power_duration_outlier"
  | "future_timestamp"
  | "orphaned_reference"
  | "stale_heartbeat_mismatch";

export type AnomalyAction = "deduplicated" | "excluded" | "reclassified";

export interface AnomalyRecord {
  id: string;
  category: AnomalyCategory;
  entityType: "session" | "fault" | "charger";
  entityId: string;
  stationId: string;
  detectedAt: string;
  summary: string;
  rule: string;
  action: AnomalyAction;
  impactNote: string;
  rawSample: Record<string, unknown>;
}

export interface CleanedCharger extends RawCharger {
  derivedStatus: DerivedChargerStatus;
  hoursSinceHeartbeat: number;
  isOnlineEffective: boolean;
  activeFault: RawFault | null;
  flaggedStaleAnomaly: boolean;
}

export interface CleanedSession extends RawSession {
  durationMinutes: number;
  avgKw: number;
  dayKey: string; // YYYY-MM-DD in Asia/Dhaka
  dayOfWeek: number; // 0=Sun..6=Sat
  hourOfDay: number; // 0..23
  isPeakHour: boolean;
}

export interface QuarantineSessionEntry {
  raw: RawSession;
  anomaly: AnomalyRecord;
}

export interface CleaningImpact {
  rawSessionCount: number;
  validSessionCount: number;
  removedSessionCount: number;
  rawRevenueBdt: number;
  cleanRevenueBdt: number;
  revenueInflatedBdt: number;
  revenueInflatedPct: number;
  rawOnlineChargers: number;
  effectiveOnlineChargers: number;
  uptimeOverstatedPct: number;
}

export interface CleanedDataset {
  snapshotIso: string;
  snapshotMs: number;
  stations: RawStation[];
  chargers: CleanedCharger[];
  sessions: CleanedSession[];
  quarantinedSessions: QuarantineSessionEntry[];
  faults: RawFault[];
  tickets: RawTicket[];
  anomalies: AnomalyRecord[];
  impact: CleaningImpact;
  technicianPool: string[];
}

export interface StationSummary {
  station: RawStation;
  chargers: CleanedCharger[];
  totalConnectors: number;
  onlineConnectors: number;
  faultedConnectors: number;
  offlineConnectors: number;
  staleConnectors: number;
  chargingNowConnectors: number;
  uptimePct: number;
  healthLevel: StationHealthLevel;
  urgencyScore: number;
  urgencyTier: "P1" | "P2" | "P3" | "OK";
  urgencyReasons: string[];
  primaryIssue: string;
  maxDownHours: number;
  activeFaults: RawFault[];
  openTickets: RawTicket[];
  overdueTickets: RawTicket[];
  sessionsCount: number;
  prevSessionsCount: number;
  energyKwh: number;
  prevEnergyKwh: number;
  revenueBdt: number;
  prevRevenueBdt: number;
  utilizationPct: number;
  prevUtilizationPct: number;
  avgSessionMinutes: number;
}

export interface PeriodComparisonPoint {
  index: number;
  label: string;
  currentDateLabel: string;
  previousDateLabel: string;
  currentEnergyKwh: number;
  previousEnergyKwh: number;
  currentRevenueBdt: number;
  previousRevenueBdt: number;
  currentSessions: number;
  previousSessions: number;
}

export interface HeatmapCell {
  dayIndex: number; // 0=Sun..6=Sat (Bangladesh workweek starts Sun!)
  dayLabel: string;
  hour: number; // 0..23
  utilizationPct: number;
  avgActiveChargers: number;
  totalSessions: number;
  avgKwhPerSession: number;
}

export interface AreaPerformance {
  area: DhakaArea;
  stationCount: number;
  connectorCount: number;
  onlineConnectors: number;
  healthLevel: StationHealthLevel;
  criticalCount: number;
  energyKwh: number;
  prevEnergyKwh: number;
  revenueBdt: number;
  prevRevenueBdt: number;
  revenueDeltaPct: number;
  utilizationPct: number;
}

export interface NetworkMetrics {
  rangeKey: DateRangeKey;
  rangeLabel: string;
  currentWindowLabel: string;
  previousWindowLabel: string;
  totalStations: number;
  healthyStations: number;
  warningStations: number;
  criticalStations: number;
  totalConnectors: number;
  onlineConnectors: number;
  chargingNowConnectors: number;
  uptimePct: number;
  openFaultCount: number;
  criticalFaultCount: number;
  overdueTicketCount: number;
  unassignedTicketCount: number;
  avgDispatchEtaMin: number;
  // Q2 WoW / period comparison
  energyKwh: number;
  prevEnergyKwh: number;
  energyDeltaPct: number;
  revenueBdt: number;
  prevRevenueBdt: number;
  revenueDeltaPct: number;
  sessionsCount: number;
  prevSessionsCount: number;
  sessionsDeltaPct: number;
  utilizationPct: number;
  prevUtilizationPct: number;
  utilizationDeltaPts: number;
  avgSessionKwh: number;
  avgSessionMin: number;
  peakSharePct: number;
  // Charts & tables
  comparisonSeries: PeriodComparisonPoint[];
  heatmapCells: HeatmapCell[];
  peakInsight: {
    peakWindow: string;
    peakUtilPct: number;
    idleWindow: string;
    idleUtilPct: number;
  };
  areaBreakdown: AreaPerformance[];
  stationSummaries: StationSummary[];
  priorityQueue: StationSummary[];
  hotspots: StationSummary[];
  underutilized: StationSummary[];
}
