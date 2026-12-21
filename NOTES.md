# GridPulse — Design & Engineering Notes

## 1. How the Layout Answers the Three Morning Questions

The Overview follows a top-down **editorial briefing hierarchy** designed so the operations manager understands the network inside five seconds without hunting through card soup:

1. **Is the network healthy right now? Which stations need attention, and how urgently?**
   - **Verdict Masthead:** Opens with a single-sentence dynamic status headline and a vertical status stripe (`DEGRADED`, `ATTENTION ADVISED`, or `NOMINAL`), paired with verified uptime, open faults, and average dispatch ETA.
   - **Priority Dispatch Queue + Dhaka Corridor Grid:** Lists *only* stations needing action by default, ranked by a transparent urgency score (fault severity × offline connector ratio + outage duration + SLA breach + unassigned ticket, weighted by site demand). Each row embeds a **connector mini-barcode** showing every physical bay's live state. Beside it, the schematic Dhaka SVG map highlights spatial clustering and lets the manager toggle Health vs. Demand or click any district label to filter the whole console.

2. **How is the business performing this week compared with last week?**
   - **Unified Comparison Strip & Overlay Chart:** Four hairline-separated metrics (Energy, Revenue, Valid Sessions, Utilization) display period-over-period deltas directly above a date-aligned dual-period line chart (solid cobalt = current period, dashed slate = prior period), switchable between kWh, BDT (`৳`), and sessions. A compact **Revenue by Zone** ranking shows which Dhaka districts drive growth and which lag.

3. **Where and when is demand highest, and where is capacity going unused?**
   - **Hourly Utilization Heatmap (Sun–Thu vs. Fri–Sat):** Reflects Bangladesh's actual workweek so evening commuter surges (`18:00–21:00`) stand out clearly from weekend patterns and overnight idle windows.
   - **Capacity Spectrum:** Separates the top 5 near-saturation hotspots (expansion/pricing candidates) from the bottom 5 *healthy* idle stations—explicitly excluding faulted stations so hardware outages are never misread as low demand.

Clicking any station row, map node, or capacity bar opens the dedicated **Station Detail View** with physical bay diagnostics, interactive technician dispatch/resolution controls, daily energy trend, fault/ticket history, and a session log with a toggle to inspect quarantined raw records.

---

## 2. Two Design Decisions & Alternatives Set Aside

- **Decision 1 — Schematic Dhaka SVG Grid over embedded slippy map tiles (Leaflet/Mapbox).**  
  *Alternative set aside:* A standard geographic street map. Street labels, POIs, and tile contrast add visual noise that competes with fault status, and external map tiles fail in offline/single-file environments. A crisp transit-style schematic SVG preserves real corridor orientation (Airport Rd, Pragati Sarani, Mirpur Rd, Hatirjheel) with instant zero-latency filtering and synchronized table hover states.

- **Decision 2 — Daylight-First Dual Theme (Cool Slate + Obsidian Night) with Semantic Color Restraint.**  
  *Alternative set aside:* A dark-only glowing neon dashboard template. Dark-only shells fatigue morning operators, so GridPulse opens in a crisp, sunlit Slate canvas (`#F4F6FA`) paired with electric sapphire/cyan mobility accents and soft radial status glow. An instant Light/Dark toggle (`⌘K` or header icon) supports 24/7 night-shift rooms without sacrificing hierarchy or status clarity.

---

## 3. Data Anomalies Found & Handling Strategy

> *Note:* Because the raw `gridpulse-data.json` attachment was not present in the starter sandbox, a deterministic 30-day raw export (`src/data/generateRawDataset.ts`, downloadable via the workspace menu) was modeled with realistic Dhaka fleet records and dirty telemetry defects. All rules live transparently in `src/data/cleanData.ts` and are inspectable in the **Data Hygiene & Anomaly Audit Drawer**.

| Anomaly Category | Rule Applied | Action |
| :--- | :--- | :--- |
| **Stale heartbeat contradictions** | Charger marked `available`/`charging` with heartbeat `> 6h` old | Reclassified as `Suspected Offline` so uptime is not overstated and triage surfaces silent bays |
| **Duplicate session rows** | Unique `id` constraint (retry webhook bursts) | Deduplicated; earliest `ingestedAt` kept |
| **Negative / zero energy readings** | Delivered `energyKwh <= 0` billed positive BDT | Excluded from KPIs & revenue totals; flagged for billing audit |
| **Physics / duration outliers** | `avgKw > 1.25× maxKw`, duration `> 18h`, or `> 180 kWh` | Excluded to prevent meter overflows and stuck relays from skewing charts |
| **Future clock-drift timestamps** | Session start/end after snapshot `2026-12-24 08:30 BST` | Quarantined outside reporting window |
| **Orphaned fault records** | Foreign-key check against active station/charger registry | Excluded so legacy test rigs (`DHK-TST-99`) do not trigger false alerts |

---

## 4. How AI Tools Were Used

AI assistance was used for accelerating boilerplate TypeScript interfaces, seeding the deterministic 40-station Dhaka dataset generator, drafting Recharts configuration, and verifying responsive layout spacing across breakpoints. Information hierarchy decisions, the urgency scoring formula, anomaly-handling policy (e.g., separating stale heartbeats and excluding outages from the underutilized list), Bangladesh workweek framing, and final visual polish/review were directed and refined manually.
