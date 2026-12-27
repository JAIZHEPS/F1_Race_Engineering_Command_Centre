import { KpiTile, NoteBanner } from '../components/KpiTile';

export function AboutView() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiTile label="Event" value="Bahrain GP '24" sub="5.412 km · 15 turns · 3 DRS zones" accent="#E10600" />
        <KpiTile label="Session Key" value="9472" sub="OpenF1 Historical Race" accent="#00D4FF" />
        <KpiTile label="Stack" value="React + API" sub="Vite · TS · Tailwind · Starlette" accent="#00E676" />
        <KpiTile label="Auth Required" value="None" sub="No paid F1TV credentials" accent="#FFB703" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-4 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#00D4FF]">
            Architecture &amp; Multi-Frame Wall
          </div>
          <p className="text-[12px] text-[#D9D9D9] leading-relaxed">
            Built as an authentic pit-wall command centre with switchable <strong>Single</strong>, <strong>Dual Split</strong>, <strong>Quad 2×2</strong>, and <strong>Broadcast</strong> frames. Every monitor frame lets you swap any of the 12 analytical feeds independently or maximize it for deep-dive inspection.
          </p>
          <ul className="text-[11.5px] text-[#A8A8A8] space-y-1 list-disc list-inside">
            <li><strong>Frontend:</strong> React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide Icons</li>
            <li><strong>Backend API:</strong> Python Starlette + Uvicorn serving cached Pandas aggregations from <code>data/processed/</code></li>
            <li><strong>Legacy UI:</strong> Original Streamlit dashboard (<code>main.py</code>) preserved intact</li>
          </ul>
        </div>

        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-4 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#00E676]">
            Data Source &amp; Scope
          </div>
          <ul className="text-[11.5px] text-[#D9D9D9] space-y-1.5 list-disc list-inside">
            <li><strong>OpenF1 API:</strong> <code>https://api.openf1.org/v1/</code> (Meeting 1229, Session 9472)</li>
            <li><strong>Laps:</strong> 1,129 total rows across 20 drivers (1,086 matched valid laps)</li>
            <li><strong>Telemetry:</strong> 34,819 samples for Max Verstappen (#1 VER)</li>
            <li><strong>Stints:</strong> 63 stint records with lap bounds and compound labels</li>
            <li><strong>Offline-Ready:</strong> Zero live API calls on page switches</li>
          </ul>
        </div>
      </div>

      <NoteBanner tone="warn">
        <strong>Key Analytical Caveats:</strong> Only <code>HARD</code> and <code>SOFT</code> compounds exist (no MEDIUM). Tire averages are descriptive, not controlled tests. #2 SAR Lap 10 (<strong>161.860s</strong>, S1 83.300s, SOFT) skews raw averages — toggles are provided on Lap Times &amp; Tires. The <code>brake</code> channel is a binary switch (<code>0/100</code>), not hydraulic pressure. Neutral gear (<code>0</code>) is excluded from 1–8 charts, and sample counts ≠ exact time spent in gear. Unknown DRS codes (<code>2, 3</code>) are preserved separately. Pit-stop stationary durations are not present in the CSVs.
      </NoteBanner>

      <pre className="bg-[#080808] border border-[#242424] rounded-md p-3 text-[10.5px] font-mono-num text-[#A8A8A8] overflow-x-auto leading-relaxed">{`F1_Race_Engineering_Command_Centre/
├── api/
│   └── server.py            # Starlette + Uvicorn REST API & SPA static host
├── frontend/
│   ├── src/
│   │   ├── components/      # MonitorFrame, KpiTile, TimingTowerRail
│   │   ├── views/           # 12 interactive engineering monitor modules
│   │   ├── App.tsx          # Multi-frame command wall (Single / Dual / Quad / Broadcast)
│   │   └── index.css        # Motorsport design tokens & carbon grid theme
│   └── dist/                # Production build served directly on port 8000
├── dashboards/ & main.py    # Preserved Streamlit application
├── data/processed/          # Preprocessed OpenF1 CSV datasets
├── src/ & assets/           # Original analysis scripts & HTML dashboards
└── README.md`}</pre>
    </div>
  );
}
