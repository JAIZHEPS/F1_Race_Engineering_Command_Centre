import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiTile, NoteBanner } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { StrategyResponse } from '../types';

export function StrategyView() {
  const { data, loading, error } = useApi<StrategyResponse>('/api/strategy');

  if (loading) return <div className="text-xs font-mono-num text-[#8C8C8C] p-4">LOADING STRATEGY WALL…</div>;
  if (error || !data) return <div className="text-xs text-[#E10600] p-4">Error: {error}</div>;

  const topPattern = data.patterns[0];
  const lapTicks = [1, 10, 20, 30, 40, 50, data.max_lap];

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiTile
          label="Top Strategy"
          value={`${topPattern?.drivers ?? 0} drivers`}
          sub={topPattern?.sequence ?? ''}
          accent="#E10600"
        />
        <KpiTile
          label="Total Stints"
          value={`${data.total_stints}`}
          sub={`${data.drivers.length} drivers logged`}
          accent="#00D4FF"
        />
        <KpiTile
          label="Stint Transitions"
          value={`${data.total_transitions}`}
          sub={`${data.pit_out_flags} pit-out flags in laps`}
          accent="#FFB703"
        />
        <KpiTile
          label="Avg Stint Length"
          value={`${data.avg_stint_length} laps`}
          sub={`Range: ${data.min_stint_length}–${data.max_stint_length} laps`}
          accent="#00E676"
        />
      </div>

      {/* Authentic F1 Pit-Wall Tire Stint Gantt Matrix */}
      <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8]">
            Full-Field Tire Stint Strategy Wall (Ordered by Avg Pace)
          </span>
          <div className="flex items-center gap-3 text-[10px] font-mono-num">
            <span className="flex items-center gap-1.5 text-[#FFFFFF]">
              <span className="w-3 h-3 rounded-sm bg-[#E10600]" /> SOFT
            </span>
            <span className="flex items-center gap-1.5 text-[#FFFFFF]">
              <span className="w-3 h-3 rounded-sm bg-[#E5E7EB]" /> HARD
            </span>
          </div>
        </div>

        {/* Lap ruler header */}
        <div className="grid grid-cols-[62px_1fr_54px] items-center gap-2 pb-1.5 mb-1 border-b border-[#242424] text-[9.5px] font-mono-num text-[#8C8C8C]">
          <span>DRV</span>
          <div className="relative h-3">
            {lapTicks.map((t) => (
              <span
                key={t}
                className="absolute -translate-x-1/2"
                style={{ left: `${((t - 1) / (data.max_lap - 1)) * 100}%` }}
              >
                L{t}
              </span>
            ))}
          </div>
          <span className="text-right">STOPS</span>
        </div>

        <div className="space-y-1">
          {data.drivers.map((d) => (
            <div
              key={d.driver_number}
              className="grid grid-cols-[62px_1fr_54px] items-center gap-2 py-[2px] hover:bg-[#141414] rounded px-0.5 transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="w-[3px] h-4 rounded-sm shrink-0"
                  style={{ backgroundColor: d.team_color }}
                />
                <span className="font-display text-[11px] font-bold text-white">
                  {d.driver_code}
                </span>
              </div>

              <div className="relative h-5 bg-[#050505] rounded overflow-hidden border border-[#262626]">
                {d.stints.map((s) => {
                  const leftPct = ((s.lap_start - 1) / data.max_lap) * 100;
                  const widthPct = (s.length / data.max_lap) * 100;
                  const isSoft = s.compound === 'SOFT';
                  return (
                    <div
                      key={s.stint_number}
                      className={`absolute top-0 bottom-0 flex items-center justify-center font-mono-num text-[9.5px] font-bold border-r-2 border-[#050505] transition-opacity hover:opacity-90 ${
                        isSoft
                          ? 'bg-[#E10600]/90 text-white'
                          : 'bg-[#E2E8F0] text-[#0A0A0A]'
                      }`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      title={`${d.driver_code} Stint ${s.stint_number}: ${s.compound} · Laps ${s.lap_start}–${s.lap_end} (${s.length} laps)${
                        s.tyre_age_at_start !== null ? ` · Start age: ${s.tyre_age_at_start}` : ''
                      }`}
                    >
                      {s.length >= 4 ? `${s.compound[0]} · ${s.length}` : s.compound[0]}
                    </div>
                  );
                })}
              </div>

              <div className="font-mono-num text-[10px] text-right text-[#A8A8A8]">
                {d.transitions} {d.transitions === 1 ? 'stop' : 'stops'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Patterns + Compound length summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Strategy Sequence Frequency
          </div>
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.patterns} layout="vertical" margin={{ top: 4, right: 18, left: 10, bottom: 2 }}>
                <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#969696', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#333333' }} tickLine={false} />
                <YAxis type="category" dataKey="sequence" width={145} tick={{ fill: '#D9D9D9', fontSize: 9.5, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="drivers" name="Drivers" fill="#00D4FF" radius={[0, 3, 3, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0A0A0A]/85 border border-[#242424] rounded-md p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A8A8] mb-2">
            Stint Length Summary by Compound
          </div>
          <div className="space-y-2.5 font-mono-num text-[11px]">
            {data.length_stats.map((ls) => (
              <div key={ls.compound} className="bg-[#121212] border border-[#242424] rounded p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ls.color }} />
                    {ls.compound}
                  </span>
                  <span className="text-[#A8A8A8]">{ls.count} stints</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-[10px] text-[#A8A8A8]">
                  <div>MIN <span className="block text-white font-bold text-[12px]">{ls.min}L</span></div>
                  <div>MED <span className="block text-white font-bold text-[12px]">{ls.median}L</span></div>
                  <div>AVG <span className="block text-[#00D4FF] font-bold text-[12px]">{ls.mean}L</span></div>
                  <div>MAX <span className="block text-white font-bold text-[12px]">{ls.max}L</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <NoteBanner>
        Stint transitions are inferred from consecutive <code>lap_end → lap_start</code> boundaries (source: <code>{data.source}</code>). Exact pit-lane stop durations and pit-entry timestamps are not present in the dataset.
      </NoteBanner>
    </div>
  );
}
