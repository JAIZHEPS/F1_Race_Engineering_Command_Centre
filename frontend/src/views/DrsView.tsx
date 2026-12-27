import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiTile, NoteBanner } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { DrsResponse } from '../types';

export function DrsView() {
  const { data, loading, error } = useApi<DrsResponse>('/api/drs');
  const [logScale, setLogScale] = useState(true);

  if (loading) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING DRS CODES…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const { categories, raw_codes, events } = data;
  const catMap = Object.fromEntries(categories.map((c) => [c.short, c]));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiTile
          label="DRS ON (Confirmed)"
          value={(catMap['DRS ON']?.samples ?? 0).toLocaleString()}
          sub={`${(catMap['DRS ON']?.pct ?? 0).toFixed(3)}% · Codes 10, 12, 14`}
          accent="#00E676"
          valueColor="#00E676"
        />
        <KpiTile
          label="DRS OFF (Confirmed)"
          value={(catMap['DRS OFF']?.samples ?? 0).toLocaleString()}
          sub={`${(catMap['DRS OFF']?.pct ?? 0).toFixed(2)}% · Codes 0, 1`}
          accent="#E10600"
        />
        <KpiTile
          label="Eligible (Detected)"
          value={(catMap['Eligible']?.samples ?? 0).toLocaleString()}
          sub={`${(catMap['Eligible']?.pct ?? 0).toFixed(3)}% · Code 8`}
          accent="#FFB703"
          valueColor="#FFB703"
        />
        <KpiTile
          label="Unknown States"
          value={(catMap['Unknown']?.samples ?? 0).toLocaleString()}
          sub={`${(catMap['Unknown']?.pct ?? 0).toFixed(3)}% · Codes 2, 3`}
          accent="#9CA3AF"
        />
      </div>

      <NoteBanner tone="warn">
        Not every non-zero DRS state means the wing is open. Codes <code>10, 12, 14</code> = confirmed ON, <code>8</code> = eligible/detected, <code>0, 1</code> = confirmed OFF, and <code>2, 3</code> are preserved separately as <strong>Unknown / Indeterminate</strong> (not merged into OFF).
      </NoteBanner>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8]">
              Classified DRS States
            </span>
            <label className="flex items-center gap-1.5 text-[10px] text-[#A8A8A8] cursor-pointer">
              <input
                type="checkbox"
                checked={logScale}
                onChange={(e) => setLogScale(e.target.checked)}
                className="accent-[#00D4FF]"
              />
              LOG SCALE
            </label>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} margin={{ top: 6, right: 8, left: -10, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="short"
                  tick={{ fill: '#FFFFFF', fontSize: 10.5, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#333333' }}
                  tickLine={false}
                />
                <YAxis
                  scale={logScale ? 'log' : 'linear'}
                  domain={logScale ? [1, 'auto'] : [0, 'auto']}
                  allowDataOverflow
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="samples" name="Samples" radius={[3, 3, 0, 0]}>
                  {categories.map((c) => (
                    <Cell key={c.short} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Speed at Non-OFF DRS Samples (code ≥ 2)
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 6, right: 10, left: -14, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="minute_idx"
                  name="Event #"
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#333333' }}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="speed"
                  name="km/h"
                  domain={[0, 340]}
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: number, name: string) => [v, name]}
                />
                <Scatter data={events} name="Speed (km/h)">
                  {events.map((ev, i) => (
                    <Cell key={i} fill={ev.color} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#111111] border-b border-[#242424] text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C]">
              <th className="px-3 py-2">Raw Code</th>
              <th className="px-3 py-2">Classification</th>
              <th className="px-3 py-2 text-right">Samples</th>
              <th className="px-3 py-2 text-right">Share</th>
              <th className="px-3 py-2 text-right">Avg Speed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C1C1C] font-mono-num text-[11px]">
            {raw_codes.map((r) => (
              <tr key={r.code} className="hover:bg-[#141414]">
                <td className="px-3 py-2.5 font-bold text-white">{r.code}</td>
                <td className="px-3 py-2.5 font-sans">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }} />
                    <span className="text-[#D9D9D9]">{r.category}</span>
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right text-[#FFFFFF]">{r.samples.toLocaleString()}</td>
                <td className="px-3 py-2.5 text-right text-[#A8A8A8]">{r.pct.toFixed(4)}%</td>
                <td className="px-3 py-2.5 text-right text-[#00D4FF]">{r.avg_speed.toFixed(1)} km/h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
