import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiTile } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { SectorsResponse } from '../types';

export function SectorsView() {
  const { data, loading, error } = useApi<SectorsResponse>('/api/sectors');
  const [tab, setTab] = useState<'s1' | 's2' | 's3' | 'stack'>('s1');

  if (loading) return <div className="text-xs font-mono-num text-[#64748B] p-4">LOADING SECTOR SPLITS…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const { bests, composite_best, drivers } = data;
  const activeRows = tab === 'stack' ? drivers : [...drivers].sort((a, b) => a[tab] - b[tab]);

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiTile
          label="Sector 1 Leader"
          value={`${bests.s1.driver_code} · ${bests.s1.time.toFixed(3)}s`}
          sub={bests.s1.team}
          accent="#00E676"
          valueColor="#00E676"
        />
        <KpiTile
          label="Sector 2 Leader"
          value={`${bests.s2.driver_code} · ${bests.s2.time.toFixed(3)}s`}
          sub={bests.s2.team}
          accent="#00D4FF"
          valueColor="#00D4FF"
        />
        <KpiTile
          label="Sector 3 Leader"
          value={`${bests.s3.driver_code} · ${bests.s3.time.toFixed(3)}s`}
          sub={bests.s3.team}
          accent="#FFB703"
          valueColor="#FFB703"
        />
        <KpiTile
          label="Composite Avg Best"
          value={`${composite_best.toFixed(3)}s`}
          sub="Sum of best avg S1+S2+S3"
          accent="#A855F7"
          valueColor="#C084FC"
        />
      </div>

      <div className="bg-[#0B101A] border border-[#1E2736] rounded-md p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1 bg-[#121927] border border-[#243146] rounded p-0.5 text-[10.5px] font-semibold">
            {(
              [
                ['s1', 'SECTOR 1'],
                ['s2', 'SECTOR 2'],
                ['s3', 'SECTOR 3'],
                ['stack', 'STACKED TOTAL'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  tab === k ? 'bg-[#E10600] text-white' : 'text-[#8B9BB4] hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <span className="font-mono-num text-[10px] text-[#64748B]">AVG TIME (SECONDS)</span>
        </div>

        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            {tab === 'stack' ? (
              <BarChart data={activeRows} margin={{ top: 4, right: 10, left: -12, bottom: 2 }}>
                <CartesianGrid stroke="#1A2332" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="driver_code" tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#222E42' }} tickLine={false} />
                <YAxis tick={{ fill: '#7D8DA6', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="s1" name="S1" stackId="a" fill="#00E676" />
                <Bar dataKey="s2" name="S2" stackId="a" fill="#00D4FF" />
                <Bar dataKey="s3" name="S3" stackId="a" fill="#FFB703" radius={[2, 2, 0, 0]} />
              </BarChart>
            ) : (
              <BarChart data={activeRows} margin={{ top: 4, right: 10, left: -12, bottom: 2 }}>
                <CartesianGrid stroke="#1A2332" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="driver_code" tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#222E42' }} tickLine={false} />
                <YAxis domain={['dataMin - 0.3', 'dataMax + 0.3']} tick={{ fill: '#7D8DA6', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v.toFixed(3)}s`, tab.toUpperCase()]} />
                <Bar dataKey={tab} radius={[2, 2, 0, 0]}>
                  {activeRows.map((d, i) => (
                    <Cell
                      key={d.driver_number}
                      fill={
                        i === 0
                          ? '#A855F7'
                          : d.team_color
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-[#0B101A] border border-[#1E2736] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0E1420] border-b border-[#1E2736] text-[10px] font-semibold uppercase tracking-wider text-[#6D7E98]">
                <th className="px-2.5 py-2">P</th>
                <th className="px-2.5 py-2">Driver</th>
                <th className="px-2.5 py-2 text-right">S1</th>
                <th className="px-2.5 py-2 text-right">S2</th>
                <th className="px-2.5 py-2 text-right">S3</th>
                <th className="px-2.5 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#151D2B] font-mono-num text-[11px]">
              {drivers.map((d) => (
                <tr key={d.driver_number} className="hover:bg-[#121927]">
                  <td className="px-2.5 py-1.5 text-[#94A3B8] font-bold">{d.rank}</td>
                  <td className="px-2.5 py-1.5 font-sans">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-1 h-3.5 rounded-sm" style={{ backgroundColor: d.team_color }} />
                      <span className="font-display font-bold text-white">{d.driver_code}</span>
                    </span>
                  </td>
                  <td className={`px-2.5 py-1.5 text-right ${d.s1_delta === 0 ? 'text-[#C084FC] font-bold' : 'text-[#CBD5E1]'}`}>
                    {d.s1.toFixed(3)}
                  </td>
                  <td className={`px-2.5 py-1.5 text-right ${d.s2_delta === 0 ? 'text-[#C084FC] font-bold' : 'text-[#CBD5E1]'}`}>
                    {d.s2.toFixed(3)}
                  </td>
                  <td className={`px-2.5 py-1.5 text-right ${d.s3_delta === 0 ? 'text-[#C084FC] font-bold' : 'text-[#CBD5E1]'}`}>
                    {d.s3.toFixed(3)}
                  </td>
                  <td className="px-2.5 py-1.5 text-right text-white font-semibold">{d.total.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
