import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiTile, NoteBanner } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { TiresResponse } from '../types';

export function TiresView() {
  const [excludeOutlier, setExcludeOutlier] = useState(false);
  const { data, loading, error } = useApi<TiresResponse>(
    `/api/tires?exclude_outlier=${excludeOutlier}`,
  );

  if (loading) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING TIRE ANALYTICS…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const hard = data.compounds.find((c) => c.compound === 'HARD');
  const soft = data.compounds.find((c) => c.compound === 'SOFT');
  const deltaData = [...data.driver_comparison]
    .filter((d) => d.soft_minus_hard !== null)
    .sort((a, b) => (a.soft_minus_hard ?? 0) - (b.soft_minus_hard ?? 0));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0A0A0A]/85 border border-[#242424] rounded-md px-3 py-2">
        <label className="flex items-center gap-2 text-[11.5px] text-[#D9D9D9] cursor-pointer">
          <input
            type="checkbox"
            checked={excludeOutlier}
            onChange={(e) => setExcludeOutlier(e.target.checked)}
            className="accent-[#E10600]"
          />
          Exclude outlier lap &gt; 115s (SAR L10 · 161.860s SOFT) for sensitivity view
        </label>
        <span className="font-mono-num text-[10px] text-[#FFB703]">HARD / SOFT ONLY</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiTile
          label="HARD Avg Lap"
          value={hard ? `${hard.average_lap_time.toFixed(3)}s` : 'N/A'}
          sub={hard ? `${hard.total_laps} laps` : ''}
          accent="#E5E7EB"
        />
        <KpiTile
          label="SOFT Avg Lap"
          value={soft ? `${soft.average_lap_time.toFixed(3)}s` : 'N/A'}
          sub={soft ? `${soft.total_laps} laps` : ''}
          accent="#E10600"
        />
        <KpiTile
          label="Fastest HARD"
          value={hard ? `${hard.fastest_lap.toFixed(3)}s` : 'N/A'}
          sub="Best single valid lap"
          accent="#00D4FF"
        />
        <KpiTile
          label="Fastest SOFT"
          value={soft ? `${soft.fastest_lap.toFixed(3)}s` : 'N/A'}
          sub="Best single valid lap"
          accent="#00E676"
          valueColor="#00E676"
        />
      </div>

      <NoteBanner tone="warn">
        <strong>Descriptive Only:</strong> Only HARD and SOFT compounds exist in the dataset (no MEDIUM). Raw compound averages are <strong>not controlled tests</strong> — fuel load drops over race distance, stint lengths vary, and correlation does not prove causation.
      </NoteBanner>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Driver-wise SOFT minus HARD Avg Delta (s)
          </div>
          <div className="h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deltaData} margin={{ top: 4, right: 8, left: -14, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="driver_code" tick={{ fill: '#A8A8A8', fontSize: 9.5, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#333333' }} tickLine={false} />
                <YAxis tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <ReferenceLine y={0} stroke="#8C8C8C" />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v > 0 ? '+' : ''}${v.toFixed(3)}s`, 'SOFT − HARD']} />
                <Bar dataKey="soft_minus_hard" radius={[2, 2, 0, 0]}>
                  {deltaData.map((d) => (
                    <Cell key={d.driver_number} fill={(d.soft_minus_hard ?? 0) < 0 ? '#00E676' : '#E10600'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Mean Lap Time by Compound Across Race Laps
          </div>
          <div className="h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.progression} margin={{ top: 4, right: 10, left: -12, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="lap" tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#333333' }} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="HARD" stroke="#E5E7EB" strokeWidth={2} dot={false} connectNulls />
                <Line type="monotone" dataKey="SOFT" stroke="#E10600" strokeWidth={2} dot={false} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md overflow-hidden">
        <div className="px-3 py-2 bg-[#111111] border-b border-[#242424] text-[10.5px] font-semibold uppercase tracking-wider text-[#A8A8A8]">
          Precomputed Stint Performance Summary ({data.stints.length} stints)
        </div>
        <div className="max-h-[240px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-[#111111]">
              <tr className="border-b border-[#242424] text-[9.5px] font-semibold uppercase tracking-wider text-[#8C8C8C]">
                <th className="px-3 py-2.5">Driver</th>
                <th className="px-3 py-2.5">Stint</th>
                <th className="px-3 py-2.5">Compound</th>
                <th className="px-3 py-2.5 text-right">Avg Lap</th>
                <th className="px-3 py-2.5 text-right">Fastest</th>
                <th className="px-3 py-2.5 text-right">Laps</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1C1C] font-mono-num text-[11px]">
              {data.stints.map((s) => (
                <tr key={`${s.driver_number}-${s.stint_number}`} className="hover:bg-[#141414]">
                  <td className="px-3 py-2 text-white font-display font-bold">{s.driver_code}</td>
                  <td className="px-3 py-2 text-[#A8A8A8]">S{s.stint_number}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[9.5px] font-bold border ${
                        s.compound === 'SOFT'
                          ? 'border-[#E10600]/60 text-[#FF5A5F] bg-[#E10600]/10'
                          : 'border-[#E5E7EB]/50 text-[#E5E7EB] bg-[#E5E7EB]/10'
                      }`}
                    >
                      {s.compound}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right text-[#FFFFFF]">{s.average_lap_time.toFixed(3)}</td>
                  <td className="px-3 py-2 text-right text-[#00E676]">{s.fastest_lap.toFixed(3)}</td>
                  <td className="px-3 py-2 text-right text-[#A8A8A8]">{s.total_laps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
