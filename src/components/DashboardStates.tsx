import React from "react";
import { AlertOctagon, RotateCcw, FilterX } from "lucide-react";

export const DashboardLoadingState: React.FC = () => {
  return (
    <div
      className="space-y-5"
      aria-busy="true"
      aria-label="Loading GridPulse telemetry"
    >
      {/* Masthead skeleton */}
      <div className="hairline-card rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-3 flex-1">
          <div className="h-5 w-48 rounded-full skeleton-line" />
          <div className="h-8 w-3/4 max-w-md rounded-xl skeleton-line" />
          <div className="h-4 w-2/3 max-w-sm rounded-lg skeleton-line" />
        </div>
        <div className="grid grid-cols-3 gap-3 lg:w-[460px]">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl skeleton-line" />
          ))}
        </div>
      </div>

      {/* Band 1 skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 hairline-card rounded-2xl p-5 space-y-3">
          <div className="h-6 w-44 rounded-lg skeleton-line mb-4" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 w-full rounded-xl skeleton-line" />
          ))}
        </div>
        <div className="lg:col-span-5 hairline-card rounded-2xl p-5 flex flex-col justify-between min-h-[380px]">
          <div className="h-6 w-40 rounded-lg skeleton-line" />
          <div className="h-64 w-full rounded-xl skeleton-line my-4" />
          <div className="h-4 w-56 rounded-lg skeleton-line" />
        </div>
      </div>
      
      
      {/* Band 2 skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="hairline-card rounded-2xl p-5 h-28 skeleton-line" />
        ))}
      </div>
    </div>
  );
};

interface EmptyStateProps {
  onReset: () => void;
}

export const DashboardEmptyState: React.FC<EmptyStateProps> = ({ onReset }) => {
  return (
    <div className="hairline-card rounded-2xl py-20 px-6 text-center max-w-xl mx-auto my-8">
      <div className="w-12 h-12 rounded-2xl bg-surface-sunk border border-border-hair flex items-center justify-center mx-auto mb-4">
        <FilterX size={21} className="text-ink-muted" />
      </div>
      <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink-primary">
        No charging records match this slice
      </h2>
      <p className="mt-2 text-[13px] text-ink-secondary leading-relaxed">
        No verified charging sessions, active faults, or stations returned for the selected zone and date range. Raw anomalous rows may have been quarantined.
      </p>
      <div className="mt-6 flex items-center justify-center">
        <button
          type="button"
          onClick={onReset}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#0891b2] hover:opacity-92 text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer"
        >
          <RotateCcw size={14} />
          Reset filters & view all Dhaka
        </button>
      </div>
    </div>
  );
};

interface ErrorStateProps {
  onRetry: () => void;
}

export const DashboardErrorState: React.FC<ErrorStateProps> = ({ onRetry }) => {
  return (
    <div className="hairline-card rounded-2xl overflow-hidden max-w-xl mx-auto my-8 relative">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 70% at 50% 0%, rgba(225, 29, 72, 0.14), transparent 70%)",
        }}
      />
      <div className="relative py-16 px-7 text-center">
        <div className="w-12 h-12 rounded-2xl bg-status-crit-bg border border-status-crit/25 flex items-center justify-center mx-auto mb-4">
          <AlertOctagon size={22} className="text-status-crit" />
        </div>
        <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-status-crit mb-1.5">
          HTTP 503 · OCPP INGEST UNAVAILABLE
        </div>
        <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink-primary">
          Unable to load GridPulse telemetry export
        </h2>
        <p className="mt-2 text-[13px] text-ink-secondary leading-relaxed">
          The morning snapshot feed timed out before returning station heartbeats and session records. Last verified snapshot: Thu, 24 Dec 2026 08:00 BST.
        </p>
        <div className="mt-6 flex items-center justify-center">
          <button
            type="button"
            onClick={onRetry}
            className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#0891b2] hover:opacity-92 text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer"
          >
            <RotateCcw size={14} />
            Retry telemetry sync
          </button>
        </div>
      </div>
    </div>
  );
};
