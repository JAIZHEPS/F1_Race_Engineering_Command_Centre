import { ArrowRight, BarChart3, Gauge, GitCompareArrows, Timer, Wind, Zap } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiTile, NoteBanner } from '../components/KpiTile';
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { ModuleId, OverviewResponse } from '../types';

interface OverviewViewProps {
  onNavigate?: (id: ModuleId) => void;
}

const FEATURE_CARDS: {
  id: ModuleId;
  tag: string;
  title: string;
  desc: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'speed',
    tag: 'TELEMETRY · #1 VER',
    title: 'Speed & RPM Trace',
    desc: 'Full 34,819-sample speed envelope, moving-only filter, resampling & RPM correlation.',
    accent: '#E10600',
    icon: Zap,
  },
  {
    id: 'strategy',
    tag: 'PIT WALL STRATEGY',
    title: 'Tire Stint Strategy Wall',
    desc: 'Full-field Gantt stint timeline across all 20 cars with HARD/SOFT sequences & transitions.',
    accent: '#00D4FF',
    icon: BarChart3,
  },
  {
    id: 'throttle_brake',
    tag: 'DRIVER INPUTS',
    title: 'Throttle & Brake Signal',
    desc: 'Accelerator bands, full-throttle rate, and binary brake-switch trace across the race.',
    accent: '#00E676',
    icon: Gauge,
  },
  {
    id: 'sectors',
    tag: 'TIMING SPLITS',
    title: 'Sector 1 / 2 / 3 Leaders',
    desc: 'Compare average sector pace, composite best lap, and purple sector benchmarks.',
    accent: '#B138FF',
    icon: Timer,
  },
  {
    id: 'drs',
    tag: 'AERO & GEARBOX',
    title: 'DRS State Classification',
    desc: 'Confirmed ON, OFF, Eligible, and Unknown OpenF1 DRS states preserved transparently.',
    accent: '#FFD12E',
    icon: Wind,
  },
  {
    id: 'compare',
    tag: 'HEAD-TO-HEAD',
    title: 'Multi-Driver Comparison',
    desc: 'Overlay 2–5 drivers across lap traces, sectors, compounds, and speed-trap speeds.',
    accent: '#E10600',
    icon: GitCompareArrows,
  },
];

export function OverviewView({ onNavigate }: OverviewViewProps) {
  const { data, loading, error } = useApi<OverviewResponse>('/api/overview');

  if (loading) {
    return (
      <div className="p-8 font-display uppercase text-sm tracking-widest text-[#9A9AB2]">
        Loading Formula 1 Session Feed…
      </div>
    );
  }
  if (error || !data) {
    return <div className="p-8 text-sm text-[#E10600]">Error: {error}</div>;
  }

  const { event, kpis, drivers, compounds } = data;
  const totalCompoundLaps = compounds.reduce((s, c) => s + c.total_laps, 0);
  const podium = drivers.slice(0, 3);
  const nav = (id: ModuleId) => onNavigate?.(id);

  return (
    <div className="pb-6 space-y-8">
      {/* FULL-BLEED OFFICIAL F1-STYLE HERO FRONT PAGE WITH DRIVERS PHOTO */}
      <section className="relative w-full overflow-hidden rounded-b-2xl border-b-4 border-[#E10600] bg-[#0E0E15]">
        <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[540px]">
          <img
            src="/hero-drivers.jpg"
            alt="Formula 1 Drivers Grid"
            className="w-full h-full object-cover object-[center_18%]"
          />
          <div className="f1-hero-vignette absolute inset-0" />

          {/* Top-left Event Pill */}
          <div className="absolute top-4 left-4 sm:top-6 sm:left-8 flex flex-wrap items-center gap-2">
            <span className="f1-slant inline-flex items-center px-3 py-1 bg-[#E10600] text-white font-display text-[11px] font-black tracking-[0.14em] uppercase shadow-lg">
              <span>FORMULA 1 · RACE ANALYTICS</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#15151E]/85 backdrop-blur-sm border border-white/20 font-mono-num text-[11px] font-bold text-white">
              <span className="w-2 h-2 rounded-full bg-[#00E676] pulse-dot" />
              {event.event_name.toUpperCase()} · KEY {event.session_key}
            </span>
          </div>

          {/* Bottom Big Editorial F1 Heading */}
          <div className="absolute inset-x-0 bottom-0 px-4 sm:px-8 pb-6 sm:pb-8">
            <div className="max-w-5xl">
              <div className="font-mono-num text-[11px] sm:text-[12px] font-bold tracking-[0.2em] text-[#FFD12E] uppercase mb-2">
                {event.circuit} · {event.location} · {event.date}
              </div>
              <h1 className="font-f1-wide text-3xl sm:text-5xl lg:text-[58px] font-black leading-[0.96] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
                RACE ENGINEERING
                <br />
                <span className="text-[#E10600]">COMMAND</span> CENTRE
              </h1>
              <p className="mt-3 max-w-2xl text-[14px] sm:text-[16px] font-semibold text-[#E2E2EE] leading-snug">
                Full-field lap timing, high-frequency telemetry, sector splits, and tire strategy powered by real OpenF1 historical race data.
              </p>

              {/* Official F1 Bold CTA Buttons */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => nav('speed')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#E10600] hover:bg-[#FF1E16] text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer shadow-lg"
                >
                  Explore Telemetry
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => nav('strategy')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#15151E]/90 hover:bg-[#232333] border border-white/30 text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Strategy Wall
                </button>
                <button
                  onClick={() => nav('compare')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Compare Drivers
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 sm:px-7 max-w-[1460px] mx-auto space-y-8">
        {/* KPI STRIP */}
        <section>
          <div className="f1-heading-frame mb-4 flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-f1-wide text-2xl sm:text-3xl font-black text-white">
              Session Snapshot
            </h2>
            <span className="font-mono-num text-[11px] font-bold text-[#9A9AB2] pb-1">
              {event.event_name.toUpperCase()} · {event.race_laps} LAPS
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <KpiTile
              label="Total Drivers"
              value={`${kpis.total_drivers}`}
              sub="2024 Bahrain GP classification"
              accent="#00D4FF"
            />
            <KpiTile
              label="Lap Records"
              value={kpis.total_laps.toLocaleString()}
              sub={`${kpis.valid_laps.toLocaleString()} valid non-pit-out`}
              accent="#00E676"
            />
            <KpiTile
              label="Telemetry Samples"
              value={kpis.telemetry_records.toLocaleString()}
              sub="Max Verstappen (#1 VER)"
              accent="#B138FF"
            />
            <KpiTile
              label="Fastest Race Lap"
              value={kpis.fastest_lap_fmt}
              sub={`${kpis.fastest_driver_code} (#${kpis.fastest_driver_number}) · Lap ${kpis.fastest_lap_number}`}
              accent="#E10600"
              valueColor="#C875FF"
            />
          </div>
        </section>

        {/* PODIUM LEADERS (AVG PACE) */}
        <section>
          <div className="flex items-end justify-between border-b-2 border-[#2E2E40] pb-2 mb-4">
            <h2 className="font-f1-wide text-xl sm:text-2xl font-black text-white">
              Top Pace Leaders
            </h2>
            <button
              onClick={() => nav('drivers')}
              className="text-[12px] font-display font-extrabold uppercase tracking-wider text-[#E10600] hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              Full Classification <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {podium.map((d) => (
              <button
                key={d.driver_number}
                onClick={() => nav('drivers')}
                className="f1-corner-card text-left p-5 cursor-pointer overflow-hidden"
                style={{ ['--card-accent' as string]: d.team_color }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-display text-[11px] font-black uppercase tracking-[0.16em] text-[#9A9AB2]">
                      P{d.pos} · {d.team}
                    </div>
                    <div className="font-f1-wide text-2xl sm:text-[26px] font-black text-white mt-1 leading-none">
                      {d.driver_name.split(' ').slice(-1)[0]}
                    </div>
                    <div className="text-[13px] font-semibold text-[#B6B6C9] mt-0.5">
                      {d.driver_name.split(' ').slice(0, -1).join(' ')}
                    </div>
                  </div>
                  <div
                    className="font-f1-wide text-4xl font-black leading-none opacity-85"
                    style={{ color: d.team_color }}
                  >
                    {d.driver_number}
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#2E2E40] flex items-center justify-between font-mono-num text-[12px]">
                  <span className="text-[#9A9AB2]">AVG: <strong className="text-white">{d.average_fmt}</strong></span>
                  <span className={d.is_fastest_lap ? 'text-[#C875FF] font-bold' : 'text-[#00E676] font-bold'}>
                    BEST: {d.fastest_fmt}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* FEATURED ANALYTICS HUB CARDS (Official F1 Editorial Grid) */}
        <section>
          <div className="f1-heading-frame mb-4">
            <h2 className="font-f1-wide text-2xl sm:text-3xl font-black text-white">
              Engineering Modules
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  onClick={() => nav(card.id)}
                  className="f1-corner-card text-left p-5 flex flex-col justify-between gap-4 cursor-pointer group"
                  style={{ ['--card-accent' as string]: card.accent }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className="font-mono-num text-[10px] font-bold tracking-[0.14em] px-2 py-0.5 rounded bg-black/30"
                        style={{ color: card.accent }}
                      >
                        {card.tag}
                      </span>
                      <Icon className="w-5 h-5 text-[#9A9AB2] group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="font-f1-wide text-lg sm:text-[19px] font-black text-white leading-tight group-hover:text-[#FF5A55] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-[#B6B6C9] mt-1.5 leading-snug">
                      {card.desc}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 font-display text-[11.5px] font-black uppercase tracking-wider text-white group-hover:translate-x-1 transition-transform">
                    Open Feed <ArrowRight className="w-3.5 h-3.5 text-[#E10600]" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* CHARTS: AVERAGE PACE & COMPOUND DISTRIBUTION */}
        <section className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-5">
          <div className="f1-corner-card p-5" style={{ ['--card-accent' as string]: '#E10600' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-f1-wide text-lg font-black text-white">
                Average Valid Lap Pace
              </h3>
              <span className="font-mono-num text-[10px] font-bold text-[#9A9AB2]">
                SECONDS · LOWER IS FASTER
              </span>
            </div>
            <div className="h-[270px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={drivers} margin={{ top: 8, right: 12, left: -10, bottom: 2 }}>
                  <CartesianGrid stroke="#28283A" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="driver_code"
                    tick={{ fill: '#D4D4E4', fontSize: 10.5, fontFamily: 'Archivo', fontWeight: 700 }}
                    axisLine={{ stroke: '#38384D' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['dataMin - 1', 'dataMax + 0.8']}
                    tick={{ fill: '#9A9AB2', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    formatter={(value: number) => [`${value.toFixed(3)}s`, 'Avg Lap']}
                    labelFormatter={(lbl) => {
                      const drv = drivers.find((d) => d.driver_code === lbl);
                      return drv ? `${drv.driver_code} · ${drv.driver_name} (${drv.team})` : String(lbl);
                    }}
                  />
                  <Bar dataKey="average_lap" radius={[3, 3, 0, 0]}>
                    {drivers.map((d) => (
                      <Cell key={d.driver_number} fill={d.team_color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="f1-corner-card p-5 flex flex-col justify-between" style={{ ['--card-accent' as string]: '#00D4FF' }}>
            <h3 className="font-f1-wide text-lg font-black text-white mb-2">
              Tire Compound Split
            </h3>
            <div className="h-[205px] flex items-center">
              <ResponsiveContainer width="52%" height="100%">
                <PieChart>
                  <Pie
                    data={compounds}
                    dataKey="total_laps"
                    nameKey="compound"
                    innerRadius={52}
                    outerRadius={78}
                    stroke="#1E1E2B"
                    strokeWidth={3}
                  >
                    {compounds.map((c) => (
                      <Cell key={c.compound} fill={c.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(value: number) => [`${value} laps`, 'Matched']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2.5 font-mono-num text-[11.5px]">
                {compounds.map((c) => (
                  <div
                    key={c.compound}
                    className="bg-[#15151E] border border-[#2E2E40] rounded-md px-3 py-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-display font-black text-white">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        {c.compound}
                      </span>
                      <span className="text-[#B6B6C9]">
                        {((c.total_laps / totalCompoundLaps) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#9A9AB2] mt-1">
                      {c.total_laps} laps · Avg {c.average_lap_time.toFixed(3)}s
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-[11px] font-semibold text-[#9A9AB2] pt-2 border-t border-[#2E2E40] flex justify-between font-mono-num">
              <span>VER PEAK: {kpis.max_speed_ver} KM/H</span>
              <span>{kpis.total_stints} STINTS</span>
            </div>
          </div>
        </section>

        {/* OFFICIAL F1-STYLE FULL DRIVER GRID PREVIEW */}
        <section>
          <div className="flex items-end justify-between border-b-2 border-[#2E2E40] pb-2 mb-4">
            <h2 className="font-f1-wide text-xl sm:text-2xl font-black text-white">
              2024 Bahrain GP Field
            </h2>
            <button
              onClick={() => nav('drivers')}
              className="text-[12px] font-display font-extrabold uppercase tracking-wider text-[#E10600] hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              Timing Table <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
            {drivers.map((d) => (
              <button
                key={d.driver_number}
                onClick={() => nav('compare')}
                className="f1-corner-card p-3.5 text-left cursor-pointer"
                style={{ ['--card-accent' as string]: d.team_color }}
              >
                <div className="flex items-center justify-between text-[10px] font-mono-num font-bold text-[#9A9AB2]">
                  <span>P{d.pos}</span>
                  <span style={{ color: d.team_color }}>#{d.driver_number}</span>
                </div>
                <div className="font-f1-wide text-[16px] font-black text-white leading-tight mt-1 truncate">
                  {d.driver_name.split(' ').slice(-1)[0]}
                </div>
                <div className="text-[11px] font-semibold text-[#9A9AB2] truncate">
                  {d.team}
                </div>
                <div className="mt-2 pt-1.5 border-t border-[#2E2E40] font-mono-num text-[11px] flex justify-between">
                  <span className="text-white font-semibold">{d.average_fmt}</span>
                  <span className={d.pos === 1 ? 'text-[#00E676]' : 'text-[#9A9AB2]'}>
                    {d.pos === 1 ? 'LDR' : `+${d.gap_to_leader.toFixed(1)}s`}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <NoteBanner tone="warn">
          <strong>Dataset &amp; Media Note:</strong> Hero banner image is user-supplied editorial artwork. All statistics, lap times, telemetry, and stints are strictly historical <strong>2024 Bahrain Grand Prix Race</strong> data from OpenF1 API (Session Key <code>{event.session_key}</code>). Only <code>HARD</code> and <code>SOFT</code> compounds are present; car telemetry covers VER (#1) only.
        </NoteBanner>
      </div>
    </div>
  );
}
