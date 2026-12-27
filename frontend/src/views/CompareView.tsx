import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { NoteBanner } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { CompareResponse, DriversResponse } from '../types';

export function CompareView() {
  const { data: driverList } = useApi<DriversResponse>('/api/drivers');
  const [selected, setSelected] = useState<number[]>([1, 11, 55]);
  const [clipOutliers, setClipOutliers] = useState(true);

  const query = `/api/compare?drivers=${selected.join(',')}&clip_outliers=${clipOutliers}`;
  const { data, loading, error } = useApi<CompareResponse>(query);

  const toggleDriver = (num: number) => {
    if (selected.includes(num)) {
      if (selected.length <= 2) return; // keep minimum 2 selected
      setSelected(selected.filter((n) => n !== num));
    } else {
      if (selected.length >= 5) return; // clean visual cap of 5
      setSelected([...selected, num]);
    }
  };

  if (loading && !data) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING COMPARISON…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const { summary, traces, ver_telemetry } = data;
  const sectorData = ['s1', 's2', 's3'].map((k) => {
    const row: Record<string, string | number | null> = { sector: k.toUpperCase() };
    summary.forEach((s) => {
      row[s.driver_code] = s[k as 's1' | 's2' | 's3'];
    });
    return row;
  });

  const trapData = [
    { metric: 'I1 Avg', key: 'i1_mean' as const },
    { metric: 'I2 Avg', key: 'i2_mean' as const },
    { metric: 'ST Avg', key: 'st_mean' as const },
    { metric: 'ST Max', key: 'st_max' as const },
  ].map(({ metric, key }) => {
    const row: Record<string, string | number | null> = { metric };
    summary.forEach((s) => {
      row[s.driver_code] = s[key];
    });
    return row;
  });

  return (
    <div className="space-y-6">
      {/* Driver Chip Selector */}
      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C]">
            Select 2–5 Drivers to Compare
          </span>
          <label className="flex items-center gap-1.5 text-[10px] text-[#A8A8A8] cursor-pointer">
            <input
              type="checkbox"
              checked={clipOutliers}
              onChange={(e) => setClipOutliers(e.target.checked)}
              className="accent-[#00D4FF]"
            />
            Clip laps &gt; 110s
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(driverList?.drivers ?? []).map((d) => {
            const active = selected.includes(d.driver_number);
            return (
              <button
                key={d.driver_number}
                onClick={() => toggleDriver(d.driver_number)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10.5px] font-mono-num font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1F1F1F] text-white border-[#00D4FF]'
                    : 'bg-[#111111] text-[#969696] border-[#242424] hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: d.team_color }}
                />
                {d.driver_code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Head-to-Head Summary Table */}
      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#111111] border-b border-[#242424] text-[9.5px] font-semibold uppercase tracking-wider text-[#8C8C8C]">
                <th className="px-3 py-2">Driver</th>
                <th className="px-3 py-2 text-right">Avg Lap</th>
                <th className="px-3 py-2 text-right">Gap</th>
                <th className="px-3 py-2 text-right">Fastest</th>
                <th className="px-3 py-2 text-right">HARD</th>
                <th className="px-3 py-2 text-right">SOFT</th>
                <th className="px-3 py-2 text-right">ST Max</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1C1C] font-mono-num text-[11px]">
              {summary.map((s) => (
                <tr key={s.driver_number} className="hover:bg-[#141414]">
                  <td className="px-3 py-2.5 font-sans">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-1 h-4 rounded-sm" style={{ backgroundColor: s.team_color }} />
                      <span className="font-display font-bold text-white">{s.driver_code}</span>
                      <span className="text-[10px] text-[#8C8C8C] hidden sm:inline">{s.team}</span>
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right text-white">{s.average_lap.toFixed(3)}</td>
                  <td className={`px-3 py-2.5 text-right ${s.gap_to_best === 0 ? 'text-[#00E676]' : 'text-[#A8A8A8]'}`}>
                    {s.gap_to_best === 0 ? 'REF' : `+${s.gap_to_best.toFixed(3)}`}
                  </td>
                  <td className="px-3 py-2.5 text-right text-[#C084FC]">{s.fastest_lap.toFixed(3)}</td>
                  <td className="px-3 py-2.5 text-right text-[#E5E7EB]">{s.HARD?.toFixed(3) ?? '—'}</td>
                  <td className="px-3 py-2.5 text-right text-[#FF5A5F]">{s.SOFT?.toFixed(3) ?? '—'}</td>
                  <td className="px-3 py-2.5 text-right text-[#00D4FF]">{s.st_max ? `${s.st_max}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lap Trace */}
      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
          Lap-by-Lap Pace Progression
        </div>
        <div className="h-[225px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={traces} margin={{ top: 4, right: 12, left: -12, bottom: 2 }}>
              <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="lap" tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#333333' }} tickLine={false} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              {summary.map((s) => (
                <Line
                  key={s.driver_code}
                  type="monotone"
                  dataKey={s.driver_code}
                  stroke={s.team_color}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sector & Speed Trap Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Sector Time Comparison (s)
          </div>
          <div className="h-[195px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectorData} margin={{ top: 4, right: 10, left: -12, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="sector" tick={{ fill: '#FFFFFF', fontSize: 10.5, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#333333' }} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                {summary.map((s) => (
                  <Bar key={s.driver_code} dataKey={s.driver_code} fill={s.team_color} radius={[2, 2, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Lap-Record Speed Traps (km/h)
          </div>
          <div className="h-[195px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trapData} margin={{ top: 4, right: 10, left: -12, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="metric" tick={{ fill: '#FFFFFF', fontSize: 10.5, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#333333' }} tickLine={false} />
                <YAxis domain={[180, 'auto']} tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                {summary.map((s) => (
                  <Bar key={s.driver_code} dataKey={s.driver_code} fill={s.team_color} radius={[2, 2, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {ver_telemetry ? (
        <NoteBanner>
          <strong>VER Car Telemetry Available:</strong> {ver_telemetry.total_samples.toLocaleString()} samples ({ver_telemetry.moving_samples.toLocaleString()} moving · peak <strong>{ver_telemetry.max_speed} km/h</strong> · avg moving {ver_telemetry.avg_moving_speed} km/h · max RPM {ver_telemetry.max_rpm.toLocaleString()}). Multi-driver speed comparison uses lap-record traps (<code>I1 / I2 / ST</code>).
        </NoteBanner>
      ) : (
        <NoteBanner tone="warn">
          High-frequency car telemetry (throttle, brake, RPM, gear, DRS) is present only for <strong>Max Verstappen (#1 VER)</strong>. Select VER to view his summary.
        </NoteBanner>
      )}
    </div>
  );
}
