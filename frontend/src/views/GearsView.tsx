import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiTile, NoteBanner } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { GearsResponse } from '../types';

export function GearsView() {
  const { data, loading, error } = useApi<GearsResponse>('/api/gears');

  if (loading) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING GEARBOX DATA…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const { kpis, gears, timeline } = data;

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiTile
          label="Maximum Gear"
          value={`Gear ${kpis.max_gear}`}
          sub="8-speed forward gearbox"
          accent="#E10600"
        />
        <KpiTile
          label="Most Recorded"
          value={`Gear ${kpis.most_recorded_gear}`}
          sub={`${kpis.most_recorded_samples.toLocaleString()} (${kpis.most_recorded_pct}% of 1–8)`}
          accent="#00E676"
          valueColor="#00E676"
        />
        <KpiTile
          label="Neutral (Gear 0)"
          value={kpis.zero_gear_samples.toLocaleString()}
          sub={`${kpis.zero_gear_pct}% excluded from chart`}
          accent="#FFB703"
        />
        <KpiTile
          label="Gears 1–8 Samples"
          value={kpis.numbered_samples.toLocaleString()}
          sub={`Of ${kpis.total_samples.toLocaleString()} total`}
          accent="#00D4FF"
        />
      </div>

      <NoteBanner tone="warn">
        <strong>Neutral Excluded &amp; Sampling Note:</strong> Gear <code>0</code> ({kpis.zero_gear_samples.toLocaleString()} stationary/pre-race samples) is separated from numbered gears 1–8. Due to asynchronous telemetry sampling, <strong>sample counts do not equal exact time spent in a gear.</strong>
      </NoteBanner>

      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
          Numbered Gear Sample Distribution (G1–G8)
        </div>
        <div className="h-[225px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={gears} margin={{ top: 6, right: 12, left: -12, bottom: 2 }}>
              <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#FFFFFF', fontSize: 11, fontFamily: 'JetBrains Mono', fontWeight: 600 }}
                axisLine={{ stroke: '#333333' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="samples" name="Samples" radius={[3, 3, 0, 0]}>
                {gears.map((g) => (
                  <Cell
                    key={g.gear}
                    fill={
                      g.gear === kpis.most_recorded_gear
                        ? '#00E676'
                        : g.gear >= 7
                          ? '#E10600'
                          : '#475569'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Average &amp; Peak Speed per Gear (km/h)
          </div>
          <div className="h-[195px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={gears} margin={{ top: 6, right: 10, left: -14, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#D9D9D9', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#333333' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="avg_speed" name="Avg km/h" fill="#00D4FF" radius={[2, 2, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="max_speed"
                  name="Max km/h"
                  stroke="#E10600"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#E10600' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Mean Active Gear Timeline (30s bins)
          </div>
          <div className="h-[195px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeline} margin={{ top: 6, right: 10, left: -18, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="ts"
                  minTickGap={45}
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#333333' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[1, 8]}
                  ticks={[1, 2, 3, 4, 5, 6, 7, 8]}
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="gear" name="Mean Gear" stroke="#00E676" strokeWidth={1.8} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
