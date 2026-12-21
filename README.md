# GridPulse — EV Charging Network Operations Dashboard

ASR Tech Ltd | Frontend Engineering Intern Assessment  
An original, high-clarity operations dashboard for monitoring 40 EV charging stations across Dhaka, Bangladesh.

---

## Quick Start in VS Code

1. **Extract** this folder and open it in **VS Code**:
   - `File` → `Open Folder...` → select `gridpulse-dashboard`
2. **Open the integrated terminal** in VS Code (`Ctrl + `` ` or `Terminal` → `New Terminal`)
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Start the local dev server:**
   ```bash
   npm run dev
   ```
   Open the URL printed in the terminal (usually `http://localhost:5173`).
5. **Type-check & build for production:**
   ```bash
   npx tsc --noEmit && npm run build
   ```
   Output is generated in `dist/index.html`.

---

## Project Structure

```text
gridpulse-dashboard/
├── index.html                        # Entry HTML + Plus Jakarta Sans & IBM Plex Mono fonts
├── package.json                      # Dependencies & scripts
├── vite.config.ts                    # Vite + Tailwind v4 + single-file build config
├── tsconfig.json                     # TypeScript configuration
├── gridpulse-data.json               # Raw 30-day Dhaka telemetry export (with anomalies)
├── NOTES.md                          # One-page design & anomaly reasoning (for submission)
├── README.md                         # Setup & deployment guide
└── src/
    ├── main.tsx                      # React root mount
    ├── App.tsx                       # App state, routing between Overview & Station Detail
    ├── index.css                     # Design tokens, typography & hairline styling
    ├── vite-env.d.ts                 # Vite client type declarations
    ├── types/
    │   └── gridpulse.ts              # Strict TypeScript interfaces
    ├── data/
    │   ├── generateRawDataset.ts     # Deterministic 40-station Dhaka raw data generator
    │   └── cleanData.ts              # Data hygiene pipeline, urgency scoring & analytics
    ├── utils/
    │   └── cn.ts                     # Tailwind class merge helper
    └── components/
        ├── TopBar.tsx                # Frosted glass header, theme toggle, ⌘K trigger & filters
        ├── CommandPalette.tsx        # Quick-jump modal (⌘K / Ctrl+K) for stations & actions
        ├── BriefingMasthead.tsx      # Q1: Verdict banner + radial SVG uptime arc gauge
        ├── PriorityQueue.tsx         # Q1: Urgency-ranked dispatch table with bay pills & avatars
        ├── DhakaGridMap.tsx          # Q1/Q3: Schematic SVG Dhaka corridor map (Health/Demand)
        ├── BusinessPerformance.tsx   # Q2: Sparkline bento KPIs, overlay chart & zone rank
        ├── DemandCapacitySection.tsx # Q3: Sun–Sat hourly heatmap & hotspots vs idle spectrum
        ├── StationDetailView.tsx     # Station drill-down with live dispatch & resolve workflow
        ├── AnomalyAuditDrawer.tsx    # Slide-over audit trail for quarantined raw records
        └── DashboardStates.tsx       # Loading skeleton, empty filter & HTTP 503 error states
```

---

## Deploying for Submission (Vercel or Netlify)

1. Push this folder to a **GitHub repository** (remember `.gitignore` excludes `node_modules/` and `dist/`).
2. **Vercel:** Import your GitHub repo → Framework Preset: `Vite` → Build command: `npm run build` → Output directory: `dist` → Deploy.
3. **Netlify:** Import your GitHub repo → Build command: `npm run build` → Publish directory: `dist` → Deploy.
4. Note on `NOTES.md`: already included in the root directory, one page, ready for review.
5. Note on `gridpulse-data.json`: included in the root directory and also downloadable directly from the dashboard's tools menu / footer.

---

## Tech Stack

- **React 19** + **TypeScript 5** + **Vite 7**
- **Tailwind CSS v4**
- **Recharts** (dual-period comparison & station daily trend charts)
- **Framer Motion** (accessible state transitions & slide-over audit drawer)
- **Lucide React** (crisp UI icons)
