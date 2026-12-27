import { useMemo, useState } from 'react';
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
import type { DriversResponse } from '../types';

type SortKey = 'pos' | 'average_lap' | 'fastest_lap' | 'slowest_lap' | 'total_laps' | 'st_max';

export function DriversView() {
  const { data, loading, error } = useApi<DriversResponse>('/api/drivers');
  const [teamFilter, setTeamFilter] = useState<string>('ALL');
  const [metric, setMetric] = useState<'average_lap' | 'fastest_lap' | 'slowest_lap'>('average_lap');
  const [sortBy, setSortBy] = useState<SortKey>('pos');
  const [sortAsc, setSortAsc] = useState(true);

  const filtered = useMemo(() => {
    if (!data) return [];
    const list =
      teamFilter === 'ALL'
        ? data.drivers
        : data.drivers.filter((d) => d.team === teamFilter);
    return [...list].sort((a, b) => {
      const av = (a[sortBy] ?? 999) as number;
      const bv = (b[sortBy] ?? 999) as number;
      return sortAsc ? av - bv : bv - av;
    });
  }, [data, teamFilter, sortBy, sortAsc]);

  if (loading) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING TIMING SHEET…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const bestAvg = [...filtered].sort((a, b) => a.average_lap - b.average_lap)[0];
  const bestFast = [...filtered].sort((a, b) => a.fastest_lap - b.fastest_lap)[0];
  const slowest = [...filtered].sort((a, b) => b.slowest_lap - a.slowest_lap)[0];
  const chartRows = [...filtered].sort((a, b) => a[metric] - b[metric]);

  const handleSort = (col: SortKey) => {
    if (sortBy === col) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(col);
      setSortAsc(col !== 'total_laps' && col !== 'st_max');
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0A0A0A]/85 border border-[#242424] rounded-md px-3 py-2">
        <div className="flex items-center gap-2">
          <label className="text-[10px] uppercase tracking-wider text-[#8C8C8C] font-semibold">
            Team
          </label>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="bg-[#141414] border border-[#333333] rounded px-2 py-1 text-[11.5px] text-[#FFFFFF] focus:outline-none focus:border-[#00D4FF]"
          >
            <option value="ALL">All Teams (10)</option>
            {data.teams.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 bg-[#141414] border border-[#333333] rounded p-0.5 text-[10.5px] font-semibold">
          {(
            [
              ['average_lap', 'AVG'],
              ['fastest_lap', 'FASTEST'],
              ['slowest_lap', 'SLOWEST'],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => setMetric(k)}
              className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                metric === k
                  ? 'bg-[#E10600] text-white'
                  : 'text-[#A8A8A8] hover:text-white'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      {bestAvg && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <KpiTile
            label="Best Avg Pace"
            value={`${bestAvg.driver_code} (#${bestAvg.driver_number})`}
            sub={`${bestAvg.average_fmt} (${bestAvg.average_lap.toFixed(3)}s)`}
            accent="#00E676"
            valueColor="#00E676"
          />
          <KpiTile
            label="Fastest Lap"
            value={bestFast.fastest_fmt}
            sub={`${bestFast.driver_code} · ${bestFast.team}`}
            accent="#A855F7"
            valueColor="#C084FC"
          />
          <KpiTile
            label="Slowest Valid"
            value={`${slowest.slowest_lap.toFixed(3)}s`}
            sub={`${slowest.driver_code} (#${slowest.driver_number})`}
            accent="#FFB703"
          />
          <KpiTile
            label="Valid Laps Shown"
            value={filtered.reduce((s, d) => s + d.total_laps, 0).toLocaleString()}
            sub={`${filtered.length} driver(s)`}
            accent="#00D4FF"
          />
        </div>
      )}

      {/* Ranked Chart */}
      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
          Ranked by {metric.replace('_', ' ')} (seconds)
        </div>
        <div style={{ height: Math.max(200, chartRows.length * 22 + 30) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartRows}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 6, bottom: 4 }}
            >
              <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                domain={['dataMin - 0.8', 'dataMax + 0.8']}
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#333333' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="driver_code"
                width={42}
                tick={{ fill: '#FFFFFF', fontSize: 11, fontFamily: 'JetBrains Mono', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                formatter={(v: number) => [`${v.toFixed(3)}s`, metric.replace('_', ' ')]}
              />
              <Bar dataKey={metric} radius={[0, 3, 3, 0]} barSize={14}>
                {chartRows.map((d) => (
                  <Cell key={d.driver_number} fill={d.team_color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Timing Classification Table */}
      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#111111] border-b border-[#242424] text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C]">
                <th className="px-2.5 py-2 cursor-pointer hover:text-white" onClick={() => handleSort('pos')}>
                  P
                </th>
                <th className="px-2.5 py-2">Driver</th>
                <th className="px-2.5 py-2 hidden sm:table-cell">Team</th>
                <th className="px-2.5 py-2 text-right cursor-pointer hover:text-white" onClick={() => handleSort('average_lap')}>
                  Avg Lap
                </th>
                <th className="px-2.5 py-2 text-right cursor-pointer hover:text-white" onClick={() => handleSort('fastest_lap')}>
                  Fastest
                </th>
                <th className="px-2.5 py-2 text-right cursor-pointer hover:text-white" onClick={() => handleSort('slowest_lap')}>
                  Slowest
                </th>
                <th className="px-2.5 py-2 text-right cursor-pointer hover:text-white" onClick={() => handleSort('st_max')}>
                  Trap
                </th>
                <th className="px-2.5 py-2 text-right cursor-pointer hover:text-white" onClick={() => handleSort('total_laps')}>
                  Laps
                </th>
                <th className="px-2.5 py-2 hidden md:table-cell">Stints</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1C1C] font-mono-num text-[11px]">
              {filtered.map((d) => (
                <tr key={d.driver_number} className="hover:bg-[#141414] transition-colors">
                  <td className="px-2.5 py-1.5 font-bold text-[#A8A8A8]">{d.pos}</td>
                  <td className="px-2.5 py-1.5">
                    <span className="flex items-center gap-2 font-sans">
                      <span
                        className="w-1 h-4 rounded-sm shrink-0"
                        style={{ backgroundColor: d.team_color }}
                      />
                      <span className="font-display font-bold text-white">{d.driver_code}</span>
                      <span className="text-[10px] text-[#8C8C8C]">#{d.driver_number}</span>
                    </span>
                  </td>
                  <td className="px-2.5 py-1.5 font-sans text-[#A8A8A8] hidden sm:table-cell">
                    {d.team}
                  </td>
                  <td className="px-2.5 py-1.5 text-right text-[#FFFFFF]">
                    {d.average_lap.toFixed(3)}
                  </td>
                  <td
                    className={`px-2.5 py-1.5 text-right font-semibold ${
                      d.is_purple_lap ? 'text-[#C084FC]' : 'text-[#00E676]'
                    }`}
                  >
                    {d.fastest_lap.toFixed(3)}
                  </td>
                  <td className="px-2.5 py-1.5 text-right text-[#A8A8A8]">
                    {d.slowest_lap.toFixed(3)}
                  </td>
                  <td className="px-2.5 py-1.5 text-right text-[#00D4FF]">
                    {d.st_max ? `${d.st_max}` : '—'}
                  </td>
                  <td className="px-2.5 py-1.5 text-right text-[#D9D9D9]">{d.total_laps}</td>
                  <td className="px-2.5 py-1.5 hidden md:table-cell">
                    <div className="flex items-center gap-1">
                      {d.compounds.map((c, i) => (
                        <span
                          key={i}
                          className={`w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center border ${
                            c === 'SOFT'
                              ? 'border-[#E10600] text-[#E10600] bg-[#E10600]/10'
                              : 'border-[#E5E7EB] text-[#E5E7EB] bg-[#E5E7EB]/10'
                          }`}
                          title={c}
                        >
                          {c[0]}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
