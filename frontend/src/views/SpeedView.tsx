import { useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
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
import type { TelemetryResponse } from '../types';

export function SpeedView() {
  const [scope, setScope] = useState<'full' | 'moving'>('full');
  const [resample, setResample] = useState('15s');
  const { data, loading, error } = useApi<TelemetryResponse>(
    `/api/telemetry?scope=${scope}&resample=${resample}`,
  );

  if (loading) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING TELEMETRY…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const { kpis, timeline, speed_histogram, speed_vs_rpm } = data;

  return (
    <div className="space-y-3.5">
      {/* Scope Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0A0A0A]/85 border border-[#242424] rounded-md px-3 py-2">
        <div className="flex items-center gap-1 bg-[#141414] border border-[#333333] rounded p-0.5 text-[10.5px] font-semibold">
          <button
            onClick={() => setScope('full')}
            className={`px-2.5 py-1 rounded cursor-pointer ${
              scope === 'full' ? 'bg-[#3671C6] text-white' : 'text-[#A8A8A8] hover:text-white'
            }`}
          >
            FULL SESSION
          </button>
          <button
            onClick={() => setScope('moving')}
            className={`px-2.5 py-1 rounded cursor-pointer ${
              scope === 'moving' ? 'bg-[#3671C6] text-white' : 'text-[#A8A8A8] hover:text-white'
            }`}
          >
            MOVING ONLY (&gt;0 km/h)
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          <span className="text-[#8C8C8C] font-semibold uppercase tracking-wider text-[10px]">
            Window
          </span>
          {['5s', '10s', '15s', '30s', '60s'].map((w) => (
            <button
              key={w}
              onClick={() => setResample(w)}
              className={`font-mono-num px-2 py-0.5 rounded border text-[10.5px] cursor-pointer ${
                resample === w
                  ? 'border-[#E10600] bg-[#E10600]/20 text-white'
                  : 'border-[#333333] bg-[#141414] text-[#A8A8A8] hover:text-white'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiTile
          label="Max Speed"
          value={`${kpis.max_speed} km/h`}
          sub={`${kpis.peak_time_utc} · G${kpis.peak_gear}`}
          accent="#E10600"
          valueColor="#FF5A5F"
        />
        <KpiTile
          label="Average Speed"
          value={`${kpis.avg_speed.toFixed(2)} km/h`}
          sub={`${kpis.total_samples.toLocaleString()} samples`}
          accent="#00D4FF"
        />
        <KpiTile
          label="Min Speed"
          value={`${kpis.min_speed} km/h`}
          sub="In selected telemetry scope"
          accent="#FFB703"
        />
        <KpiTile
          label="Max Engine RPM"
          value={kpis.max_rpm.toLocaleString()}
          sub={`Mean RPM: ${kpis.avg_rpm.toLocaleString()}`}
          accent="#00E676"
          valueColor="#00E676"
        />
      </div>

      {/* Speed Trace */}
      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8]">
            VER #1 Speed Trace ({resample} aggregated)
          </span>
          <div className="flex items-center gap-3 text-[10px] font-mono-num text-[#A8A8A8]">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-[#E10600]" /> Mean
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-[#00D4FF]" /> Peak
            </span>
          </div>
        </div>
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={timeline} margin={{ top: 6, right: 12, left: -14, bottom: 2 }}>
              <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="ts"
                minTickGap={45}
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#333333' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 350]}
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="speed_mean"
                name="Mean (km/h)"
                stroke="#E10600"
                strokeWidth={2}
                fill="#E10600"
                fillOpacity={0.12}
              />
              <Line
                type="monotone"
                dataKey="speed_max"
                name="Peak (km/h)"
                stroke="#00D4FF"
                strokeWidth={1.3}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Histogram + Speed vs RPM */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Speed Distribution (20 km/h bins)
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={speed_histogram} margin={{ top: 6, right: 8, left: -14, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="mid"
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#333333' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Samples" fill="#00D4FF" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Mean Speed vs Mean Engine RPM
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 6, right: 12, left: -14, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="rpm"
                  name="RPM"
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#333333' }}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="speed"
                  name="km/h"
                  tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={speed_vs_rpm} fill="#00E676" fillOpacity={0.65} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <NoteBanner>
        Recorded telemetry spans <strong>{kpis.start_utc} – {kpis.end_utc}</strong>, including pre-race grid samples before the 15:03:42 UTC start. Switch to <em>MOVING ONLY</em> to isolate on-track pace.
      </NoteBanner>
    </div>
  );
}
