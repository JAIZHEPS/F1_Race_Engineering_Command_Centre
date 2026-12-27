import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiTile, NoteBanner } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { OverviewResponse } from '../types';

export function OverviewView() {
  const { data, loading, error } = useApi<OverviewResponse>('/api/overview');

  if (loading) return <div className="text-xs font-mono-num text-[#64748B] p-4">LOADING SESSION FEED…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const { event, kpis, drivers, compounds } = data;
  const totalCompoundLaps = compounds.reduce((s, c) => s + c.total_laps, 0);

  return (
    <div className="space-y-4">
      {/* Compact Session Hero Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B101A] border border-[#1E2736] rounded-md px-4 py-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono-num tracking-[0.16em] text-[#E10600] font-semibold uppercase">
            <span>R01 · {event.date}</span>
            <span className="text-[#334155]">|</span>
            <span className="text-[#00D4FF]">SESSION KEY {event.session_key}</span>
          </div>
          <h2 className="font-display text-lg font-bold text-white tracking-wide mt-0.5">
            {event.event_name} — {event.circuit}
          </h2>
        </div>
        <div className="flex items-center gap-2 font-mono-num text-[11px]">
          <span className="px-2 py-1 rounded bg-[#141B29] border border-[#243146] text-[#CBD5E1]">
            {event.session.toUpperCase()} · {event.race_laps} LAPS
          </span>
          <span className="px-2 py-1 rounded bg-[#00E676]/10 border border-[#00E676]/40 text-[#00E676]">
            {kpis.compounds.join(' / ')}
          </span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiTile
          label="Drivers"
          value={`${kpis.total_drivers}`}
          sub="Full race classification"
          accent="#00D4FF"
        />
        <KpiTile
          label="Lap Records"
          value={kpis.total_laps.toLocaleString()}
          sub={`${kpis.valid_laps.toLocaleString()} valid non-pit-out`}
          accent="#00E676"
        />
        <KpiTile
          label="Telemetry Samples"
          value={kpis.telemetry_records.toLocaleString()}
          sub="Max Verstappen (#1 VER)"
          accent="#A855F7"
        />
        <KpiTile
          label="Fastest Lap"
          value={kpis.fastest_lap_fmt}
          sub={`${kpis.fastest_driver_code} (#${kpis.fastest_driver_number}) · Lap ${kpis.fastest_lap_number}`}
          accent="#E10600"
          valueColor="#C084FC"
        />
      </div>

      {/* Pace Bar Chart */}
      <div className="bg-[#0B101A] border border-[#1E2736] rounded-md p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            Average Valid Lap Time by Driver (s)
          </span>
          <span className="font-mono-num text-[10px] text-[#64748B]">LOWER = FASTER</span>
        </div>
        <div className="h-[245px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={drivers} margin={{ top: 6, right: 12, left: -12, bottom: 2 }}>
              <CartesianGrid stroke="#1A2332" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="driver_code"
                tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#222E42' }}
                tickLine={false}
              />
              <YAxis
                domain={['dataMin - 1', 'dataMax + 0.8']}
                tick={{ fill: '#7D8DA6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                formatter={(value: number) => [`${value.toFixed(3)}s`, 'Avg Lap']}
                labelFormatter={(lbl) => {
                  const drv = drivers.find((d) => d.driver_code === lbl);
                  return drv ? `${drv.driver_code} · ${drv.driver_name} (${drv.team})` : String(lbl);
                }}
              />
              <Bar dataKey="average_lap" radius={[3, 3, 0, 0]}>
                {drivers.map((d) => (
                  <Cell key={d.driver_number} fill={d.team_color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tire Mix + Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-[#0B101A] border border-[#1E2736] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
            Matched Laps by Compound
          </div>
          <div className="h-[190px] flex items-center">
            <ResponsiveContainer width="55%" height="100%">
              <PieChart>
                <Pie
                  data={compounds}
                  dataKey="total_laps"
                  nameKey="compound"
                  innerRadius={48}
                  outerRadius={72}
                  stroke="#0B101A"
                  strokeWidth={3}
                >
                  {compounds.map((c) => (
                    <Cell key={c.compound} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value: number) => [`${value} laps`, 'Matched']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2.5 font-mono-num text-[11px]">
              {compounds.map((c) => (
                <div key={c.compound} className="bg-[#111827] border border-[#1E2736] rounded px-2.5 py-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-bold text-white">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                      {c.compound}
                    </span>
                    <span className="text-[#94A3B8]">
                      {((c.total_laps / totalCompoundLaps) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-[10px] text-[#7D8DA6] mt-1">
                    {c.total_laps} laps · Avg {c.average_lap_time.toFixed(3)}s
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#0B101A] border border-[#1E2736] rounded-md p-3 flex flex-col justify-between gap-2.5">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
              Quick Session Highlights
            </div>
            <div className="space-y-1.5 font-mono-num text-[11.5px]">
              <div className="flex justify-between py-1 border-b border-[#182130]">
                <span className="text-[#7D8DA6]">VER Peak Speed</span>
                <span className="text-[#F1F5F9] font-semibold">{kpis.max_speed_ver} km/h</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#182130]">
                <span className="text-[#7D8DA6]">Stints Recorded</span>
                <span className="text-[#F1F5F9] font-semibold">{kpis.total_stints}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#182130]">
                <span className="text-[#7D8DA6]">Compounds Available</span>
                <span className="text-[#FFB703] font-semibold">HARD / SOFT only</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#7D8DA6]">Outlier Lap Flagged</span>
                <span className="text-[#E10600] font-semibold">SAR L10 · 161.860s</span>
              </div>
            </div>
          </div>
          <NoteBanner tone="warn">
            Descriptive historical data from <strong>OpenF1 #{event.session_key}</strong>. Car telemetry covers VER (#1) only; no MEDIUM compound data is present.
          </NoteBanner>
        </div>
      </div>
    </div>
  );
}
