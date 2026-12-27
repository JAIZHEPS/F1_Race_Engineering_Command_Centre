import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiTile, NoteBanner } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { TelemetryResponse } from '../types';

const BAND_COLORS = ['#475569', '#38BDF8', '#00D4FF', '#34D399', '#10B981', '#00E676'];

export function ThrottleBrakeView() {
  const [scope, setScope] = useState<'full' | 'moving'>('full');
  const [resample, setResample] = useState('20s');
  const { data, loading, error } = useApi<TelemetryResponse>(
    `/api/telemetry?scope=${scope}&resample=${resample}`,
  );

  if (loading) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING CONTROLS TRACE…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const { kpis, timeline, throttle_bands } = data;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0A0A0A]/85 border border-[#242424] rounded-md px-3 py-2">
        <div className="flex items-center gap-1 bg-[#141414] border border-[#333333] rounded p-0.5 text-[10.5px] font-semibold">
          <button
            onClick={() => setScope('full')}
            className={`px-2.5 py-1 rounded cursor-pointer ${
              scope === 'full' ? 'bg-[#00E676] text-[#07090E]' : 'text-[#A8A8A8] hover:text-white'
            }`}
          >
            FULL SESSION
          </button>
          <button
            onClick={() => setScope('moving')}
            className={`px-2.5 py-1 rounded cursor-pointer ${
              scope === 'moving' ? 'bg-[#00E676] text-[#07090E]' : 'text-[#A8A8A8] hover:text-white'
            }`}
          >
            MOVING ONLY
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          {['10s', '20s', '30s', '60s'].map((w) => (
            <button
              key={w}
              onClick={() => setResample(w)}
              className={`font-mono-num px-2 py-0.5 rounded border text-[10.5px] cursor-pointer ${
                resample === w
                  ? 'border-[#00E676] bg-[#00E676]/20 text-white'
                  : 'border-[#333333] bg-[#141414] text-[#A8A8A8]'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiTile
          label="Avg Throttle"
          value={`${kpis.avg_throttle.toFixed(2)}%`}
          sub={`${kpis.total_samples.toLocaleString()} samples`}
          accent="#00E676"
          valueColor="#00E676"
        />
        <KpiTile
          label="Full Throttle"
          value={kpis.full_throttle_samples.toLocaleString()}
          sub={`${kpis.full_throttle_pct.toFixed(2)}% at 100%`}
          accent="#00D4FF"
        />
        <KpiTile
          label="Brake Active"
          value={kpis.brake_active_samples.toLocaleString()}
          sub={`Values: [${kpis.brake_unique_values.join(', ')}]`}
          accent="#E10600"
          valueColor="#FF5A5F"
        />
        <KpiTile
          label="Braking Freq"
          value={`${kpis.braking_freq_pct.toFixed(2)}%`}
          sub="Share with brake > 0"
          accent="#FFB703"
        />
      </div>

      <NoteBanner tone="warn">
        <strong>Signal Definition:</strong> OpenF1 <code>brake</code> is a recorded <strong>binary switch ({kpis.brake_unique_values.join(' / ')})</strong>, <strong>not hydraulic brake pressure (bar)</strong>. Charts show % of samples active per interval.
      </NoteBanner>

      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#00E676] mb-2">
          01 / Throttle Input ({resample} avg)
        </div>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeline} margin={{ top: 4, right: 10, left: -16, bottom: 2 }}>
              <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="ts"
                minTickGap={45}
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#333333' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 105]}
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="throttle_mean"
                name="Throttle %"
                stroke="#00E676"
                strokeWidth={2}
                fill="#00E676"
                fillOpacity={0.14}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FF5A5F] mb-2">
          02 / Recorded Brake Signal Active ({resample} avg)
        </div>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeline} margin={{ top: 4, right: 10, left: -16, bottom: 2 }}>
              <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="ts"
                minTickGap={45}
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#333333' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 105]}
                tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="brake_mean"
                name="Brake Active %"
                stroke="#E10600"
                strokeWidth={2}
                fill="#E10600"
                fillOpacity={0.16}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
          Throttle Application Bands
        </div>
        <div className="h-[175px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={throttle_bands} margin={{ top: 4, right: 10, left: -12, bottom: 2 }}>
              <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="band"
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
              <Bar dataKey="count" name="Samples" radius={[3, 3, 0, 0]}>
                {throttle_bands.map((b, i) => (
                  <Cell key={b.band} fill={BAND_COLORS[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
