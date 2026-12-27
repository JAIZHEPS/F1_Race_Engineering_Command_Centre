import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import type { LapsResponse } from '../types';

export function LapsView() {
  const [excludeOutliers, setExcludeOutliers] = useState(false);
  const [page, setPage] = useState(1);
  const { data, loading, error } = useApi<LapsResponse>(
    `/api/laps?exclude_outliers=${excludeOutliers}`,
  );

  if (loading) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING LAP ANALYSIS…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const { kpis, drivers, trend, outliers } = data;
  const pageSize = 10;
  const totalPages = Math.ceil(drivers.length / pageSize);
  const pageRows = drivers.slice((page - 1) * pageSize, page * pageSize);
  const fastestSorted = [...drivers].sort((a, b) => a.fastest_lap - b.fastest_lap);

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0A0A0A]/85 border border-[#242424] rounded-md px-3 py-2">
        <label className="flex items-center gap-2 text-[11.5px] text-[#D9D9D9] cursor-pointer">
          <input
            type="checkbox"
            checked={excludeOutliers}
            onChange={(e) => setExcludeOutliers(e.target.checked)}
            className="accent-[#E10600]"
          />
          Exclude outlier laps &gt; {data.outlier_threshold}s (e.g. #2 SAR L10 · 161.860s)
        </label>

        <div className="flex items-center gap-1 font-mono-num text-[10.5px]">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`px-2.5 py-1 rounded border cursor-pointer ${
                page === p
                  ? 'border-[#00D4FF] bg-[#00D4FF]/15 text-white'
                  : 'border-[#333333] bg-[#141414] text-[#A8A8A8] hover:text-white'
              }`}
            >
              P{(p - 1) * pageSize + 1}–{Math.min(p * pageSize, drivers.length)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiTile
          label="Fastest Lap"
          value={`${kpis.fastest_lap.toFixed(3)}s`}
          sub={`${kpis.fastest_driver} · L${kpis.fastest_lap_num}`}
          accent="#00E676"
          valueColor="#C084FC"
        />
        <KpiTile
          label="Average Lap"
          value={`${kpis.average_lap.toFixed(3)}s`}
          sub={`Median: ${kpis.median_lap.toFixed(3)}s`}
          accent="#00D4FF"
        />
        <KpiTile
          label="Slowest Lap"
          value={`${kpis.slowest_lap.toFixed(3)}s`}
          sub={`${kpis.slowest_driver} · L${kpis.slowest_lap_num}`}
          accent="#E10600"
        />
        <KpiTile
          label="Valid Laps"
          value={kpis.valid_laps.toLocaleString()}
          sub={`${kpis.outlier_count} outlier(s) > ${data.outlier_threshold}s`}
          accent="#FFB703"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Average Lap Time (10 per page — Page {page}/{totalPages})
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pageRows} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#333333' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="driver_code"
                  width={40}
                  tick={{ fill: '#FFFFFF', fontSize: 11, fontFamily: 'JetBrains Mono', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v.toFixed(3)}s`, 'Avg Lap']} />
                <Bar dataKey="average_lap" radius={[0, 3, 3, 0]} barSize={15}>
                  {pageRows.map((d) => (
                    <Cell key={d.driver_number} fill={d.team_color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Fastest Lap Comparison (All 20)
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fastestSorted} margin={{ top: 4, right: 10, left: -12, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="driver_code"
                  tick={{ fill: '#A8A8A8', fontSize: 9.5, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#333333' }}
                  tickLine={false}
                />
                <YAxis
                  domain={['dataMin - 1', 'dataMax + 0.6']}
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v.toFixed(3)}s`, 'Fastest']} />
                <Bar dataKey="fastest_lap" radius={[2, 2, 0, 0]}>
                  {fastestSorted.map((d, i) => (
                    <Cell key={d.driver_number} fill={i === 0 ? '#A855F7' : d.team_color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
          Field Pace Evolution by Lap Number
        </div>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 4, right: 12, left: -12, bottom: 2 }}>
              <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="lap"
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#333333' }}
                tickLine={false}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line type="monotone" dataKey="mean" name="Mean" stroke="#FFB703" strokeWidth={1.8} dot={false} />
              <Line type="monotone" dataKey="median" name="Median" stroke="#00D4FF" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="min" name="Fastest" stroke="#00E676" strokeWidth={1.6} strokeDasharray="4 2" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {outliers.length > 0 && (
        <NoteBanner tone="warn">
          <strong>Outlier Detected:</strong>{' '}
          {outliers.map((o) => (
            <span key={`${o.driver_number}-${o.lap_number}`}>
              {o.driver_code} (#{o.driver_number}) Lap {o.lap_number}: <strong>{o.lap_duration.toFixed(3)}s</strong> (S1 {o.s1.toFixed(3)}s · S2 {o.s2.toFixed(3)}s · S3 {o.s3.toFixed(3)}s)
            </span>
          ))}
        </NoteBanner>
      )}
    </div>
  );
}
