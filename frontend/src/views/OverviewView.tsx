import { ArrowRight } from 'lucide-react';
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
import { useApi } from '../hooks/useApi';
import { TOOLTIP_STYLE } from '../modules';
import type { ModuleId, OverviewResponse } from '../types';

interface OverviewViewProps {
  onNavigate?: (id: ModuleId) => void;
}

const EDITORIAL_SECTIONS: {
  id: ModuleId;
  category: string;
  title: string;
  paragraph: string;
  meta: string;
  cta: string;
  thumb: { src: string; pos?: string };
}[] = [
  {
    id: 'drivers',
    category: 'TIMING & CLASSIFICATION',
    title: 'Driver Performance & Full-Field Pace Rankings',
    paragraph:
      'Review every driver from the 2024 Bahrain Grand Prix, where Max Verstappen converted pole position into a grand chelem victory while leading every lap. Compare valid average race pace, fastest single lap, slowest lap, and speed-trap figures in a clean sortable classification table.',
    meta: '20 DRIVERS · 1,086 VALID LAPS',
    cta: 'View Timing Sheet',
    thumb: { src: '/frame-leclerc-win.jpg', pos: 'center 25%' },
  },
  {
    id: 'throttle_brake',
    category: 'DRIVER INPUTS',
    title: 'Throttle Trace & Recorded Braking Frequency',
    paragraph:
      'Sakhir is a heavy braking and traction circuit built around long straights and low-speed hairpins such as Turns 1, 4, and 10. Explore Max Verstappen’s accelerator profile, full-throttle rate, and binary brake-switch activity across the race distance.',
    meta: 'CAR #1 VER · 34,819 SAMPLES',
    cta: 'Open Throttle & Brake',
    thumb: { src: '/frame-verstappen.jpg', pos: 'center 20%' },
  },
  {
    id: 'gears',
    category: 'POWERTRAIN & GEARBOX',
    title: 'Gear Usage Distribution & Speed Envelope',
    paragraph:
      'Inspect how an 8-speed Formula 1 gearbox works across Bahrain’s 15 corners and power straights. Neutral gear is separated from gears one through eight so stationary grid periods never distort on-track figures, paired with average and peak speeds per gear.',
    meta: '8-SPEED GEARBOX · NEUTRAL SEPARATED',
    cta: 'Inspect Gearbox',
    thumb: { src: '/frame-cockpit-entry.png', pos: 'center 30%' },
  },
  {
    id: 'drs',
    category: 'AERODYNAMICS',
    title: 'DRS State Breakdown & Activation Timeline',
    paragraph:
      'Bahrain International Circuit features three official DRS zones — along the main straight, between Turns 3 and 4, and between Turns 10 and 11. This view classifies confirmed active, inactive, eligible, and indeterminate OpenF1 DRS states without collapsing unknown codes into OFF.',
    meta: '3 OFFICIAL DRS ZONES',
    cta: 'Open DRS Monitor',
    thumb: { src: '/frame-drs-speed.png', pos: 'center 58%' },
  },
  {
    id: 'laps',
    category: 'RACE PACE',
    title: 'Lap-by-Lap Pace Evolution & Outlier Control',
    paragraph:
      'Follow how lap times evolve across 57 laps (308.238 km) as fuel load burns down under the desert floodlights. Paginated ten-driver rankings keep every bar readable, and an interactive toggle lets you compare averages with or without extreme outlier laps.',
    meta: '57 LAPS · 10 PER PAGE',
    cta: 'Analyze Lap Times',
    thumb: { src: '/frame-grid-start.jpg', pos: 'center 62%' },
  },
  {
    id: 'sectors',
    category: 'SECTOR TIMING',
    title: 'Sector 1, Sector 2 & Sector 3 Benchmarks',
    paragraph:
      'Split the 5.412 km lap into its three distinct sectors — opening straight-line bursts into Turn 1 and Turn 4, the flowing technical middle section through Turns 5–13, and the final run back to the pit straight. See the fastest average driver in every sector.',
    meta: '5.412 KM · 3 SECTORS',
    cta: 'Compare Sectors',
    thumb: { src: '/frame-circuit-tower.png', pos: 'center 42%' },
  },
  {
    id: 'tires',
    category: 'COMPOUND ANALYSIS',
    title: 'Hard vs Soft Tire Performance & Stint Curves',
    paragraph:
      'Pirelli nominated the C1 (Hard), C2 (Medium), and C3 (Soft) compounds for Bahrain’s abrasive desert asphalt. In the collected stint records, drivers ran Hard and Soft stints exclusively — explore descriptive compound averages, driver deltas, and lap-by-lap pace curves.',
    meta: 'C1 HARD & C3 SOFT',
    cta: 'Open Tire Analytics',
    thumb: { src: '/frame-ferrari-twilight.png', pos: 'center 62%' },
  },
  {
    id: 'compare',
    category: 'HEAD-TO-HEAD',
    title: 'Multi-Driver Comparison & Speed-Trap Overlay',
    paragraph:
      'Compare between two and five drivers side by side across average lap time, fastest lap, sector splits, compound averages, and speed-trap telemetry. Synchronized lap-by-lap traces reveal undercut windows, stint pacing, and relative straight-line speed.',
    meta: '2–5 DRIVERS OVERLAY',
    cta: 'Launch Comparison',
    thumb: { src: '/frame-podium-rivals.jpg', pos: 'center 25%' },
  },
  {
    id: 'about',
    category: 'PROJECT & DOCUMENTATION',
    title: 'OpenF1 Data Architecture & Methodology Notes',
    paragraph:
      'Read how this command centre processes historical OpenF1 API data (Session 9472) into an offline-ready local application built with React, TypeScript, Tailwind CSS, Recharts, and Python Starlette — including full data limitations and analytical definitions.',
    meta: 'OPENF1 API · NO AUTH REQUIRED',
    cta: 'Read Project Notes',
    thumb: { src: '/frame-mclaren-lights.png', pos: 'center 65%' },
  },
];

export function OverviewView({ onNavigate }: OverviewViewProps) {
  const { data, loading, error } = useApi<OverviewResponse>('/api/overview');

  if (loading) {
    return (
      <div className="p-10 font-display uppercase text-sm tracking-widest text-[#8C8C8C]">
        Loading Formula 1 Session Feed…
      </div>
    );
  }
  if (error || !data) {
    return <div className="p-10 text-sm text-[#E10600]">Error: {error}</div>;
  }

  const { event, kpis, drivers, compounds } = data;
  const totalCompoundLaps = compounds.reduce((s, c) => s + c.total_laps, 0);
  const podium = drivers.slice(0, 3);
  const nav = (id: ModuleId) => onNavigate?.(id);

  return (
    <div className="bg-black pb-16">
      {/* HERO FRONT PAGE — FULL-BLEED 3200x1800 HD DRIVERS PHOTO */}
      <section className="relative w-full overflow-hidden border-b-4 border-[#E10600] bg-black">
        <div className="relative w-full h-[460px] sm:h-[580px] lg:h-[680px] max-h-[80vh]">
          <img
            src="/hero-drivers-hd.webp"
            alt="Formula 1 Drivers Grid"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-[center_18%] contrast-[1.03] saturate-[1.05]"
            style={{ imageRendering: 'auto' }}
          />
          <div className="f1-hero-vignette absolute inset-0" />

          <div className="absolute top-6 left-5 sm:top-8 sm:left-10 flex flex-wrap items-center gap-2.5">
            <span className="f1-slant inline-flex items-center px-3.5 py-1.5 bg-[#E10600] text-white font-display text-[11.5px] font-black tracking-[0.14em] uppercase">
              <span>FORMULA 1 · RACE ANALYTICS</span>
            </span>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-black/80 border border-white/25 font-mono-num text-[11px] font-bold text-white">
              <span className="w-2 h-2 rounded-full bg-[#00E676] pulse-dot" />
              {event.event_name.toUpperCase()}
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 px-5 sm:px-10 pb-8 sm:pb-12">
            <div className="max-w-5xl">
              <div className="inline-flex items-center bg-white text-black px-3.5 py-1 font-mono-num text-[11.5px] sm:text-[12px] font-bold tracking-[0.18em] uppercase mb-3 shadow-lg">
                {event.circuit} · {event.location} · {event.date}
              </div>
              <h1 className="font-f1-wide text-4xl sm:text-5xl lg:text-[66px] font-black leading-[0.95] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)]">
                RACE ENGINEERING
                <br />
                <span className="text-[#E10600]">COMMAND</span> CENTRE
              </h1>
              <p className="mt-4 max-w-2xl text-[15.5px] sm:text-[17.5px] text-[#F0F0F0] leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                Explore timing, telemetry, sector splits, and tire strategy from the 2024 season opener under the lights at Sakhir.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  onClick={() => nav('speed')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#E10600] hover:bg-[#FF1E16] text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Explore Telemetry
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => nav('strategy')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-black/85 hover:bg-[#1C1C1C] border border-white/40 text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Strategy Wall
                </button>
                <button
                  onClick={() => nav('compare')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/10 border border-white/30 text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Compare Drivers
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="px-5 sm:px-10 max-w-[1320px] mx-auto mt-14 space-y-16">
        {/* SESSION NUMBERS — CLEAN, SPACIOUS, UNCLUTTERED */}
        <section className="border-t-4 border-[#E10600] pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
            <h2 className="font-f1-wide text-2xl sm:text-3xl font-black text-white">
              Session Snapshot
            </h2>
            <span className="font-mono-num text-[11.5px] text-[#8C8C8C] uppercase">
              5.412 KM · 15 Turns · 3 DRS Zones · 57 Laps
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#262626] divide-y lg:divide-y-0 lg:divide-x divide-[#262626]">
            {[
              { label: 'Drivers Classified', value: `${kpis.total_drivers}`, sub: 'Full starting grid' },
              { label: 'Lap Records', value: kpis.total_laps.toLocaleString(), sub: `${kpis.valid_laps.toLocaleString()} valid race laps` },
              { label: 'Telemetry Samples', value: kpis.telemetry_records.toLocaleString(), sub: 'Max Verstappen (#1 VER)' },
              { label: 'Fastest Race Lap', value: kpis.fastest_lap_fmt, sub: `${kpis.fastest_driver_code} · Lap ${kpis.fastest_lap_number}` },
            ].map((item, i) => (
              <div key={item.label} className={`py-6 ${i > 0 ? 'lg:pl-8' : ''} pr-5`}>
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C8C8C]">
                  {item.label}
                </div>
                <div className="font-display text-[32px] sm:text-[38px] font-black text-white leading-none mt-2">
                  {item.value}
                </div>
                <div className="text-[13px] text-[#A8A8A8] mt-2">{item.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* FULL-WIDTH PHOTO FEATURE FRAME 1: RACE PACK */}
        <section>
          <button
            onClick={() => nav('speed')}
            className="group relative w-full text-left overflow-hidden border border-[#262626] hover:border-[#E10600] transition-colors cursor-pointer block"
          >
            <div className="relative h-[290px] sm:h-[360px] w-full">
              <img
                src="/frame-race-pack.jpg"
                alt="Formula 1 cars racing down the main straight under lights"
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="f1-frame-scrim absolute inset-0" />
              <div className="absolute inset-0 flex flex-col justify-center px-7 sm:px-12 max-w-2xl">
                <span className="font-mono-num text-[11px] font-bold tracking-[0.16em] text-[#E10600] uppercase">
                  Telemetry Feature · Car #1 VER
                </span>
                <h2 className="font-f1-wide text-2xl sm:text-4xl font-black text-white leading-[1.0] mt-2.5">
                  Speed, RPM &amp; Full-Race Telemetry Trace
                </h2>
                <p className="text-[15px] sm:text-[16px] text-[#E0E0E0] mt-3.5 leading-7">
                  Follow Max Verstappen’s 34,819 telemetry samples across the Bahrain Grand Prix — from peak straight-line speed of 324 km/h to engine RPM, braking frequency, and active DRS zones.
                </p>
                <span className="mt-5 inline-flex items-center gap-2 font-display text-[12.5px] font-black uppercase tracking-wider text-white group-hover:text-[#E10600] transition-colors">
                  Open Speed Telemetry <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </button>
        </section>

        {/* FULL-WIDTH PHOTO FEATURE FRAME 2: CELEBRATION */}
        <section>
          <button
            onClick={() => nav('strategy')}
            className="group relative w-full text-left overflow-hidden border border-[#262626] hover:border-[#E10600] transition-colors cursor-pointer block"
          >
            <div className="relative h-[290px] sm:h-[360px] w-full">
              <img
                src="/frame-celebration.jpg"
                alt="Formula 1 team celebrating P1 finish"
                className="w-full h-full object-cover object-[center_22%] transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="f1-frame-scrim absolute inset-0" />
              <div className="absolute inset-0 flex flex-col justify-center px-7 sm:px-12 max-w-2xl">
                <span className="font-mono-num text-[11px] font-bold tracking-[0.16em] text-[#FFD12E] uppercase">
                  Strategy Feature · Pit Wall
                </span>
                <h2 className="font-f1-wide text-2xl sm:text-4xl font-black text-white leading-[1.0] mt-2.5">
                  Race Strategy &amp; Tire Stint Sequences
                </h2>
                <p className="text-[15px] sm:text-[16px] text-[#E0E0E0] mt-3.5 leading-7">
                  See how every team approached Bahrain’s high-degradation surface through 63 recorded tire stints — comparing HARD and SOFT stint lengths, compound order, and lap-boundary pit-stop transitions.
                </p>
                <span className="mt-5 inline-flex items-center gap-2 font-display text-[12.5px] font-black uppercase tracking-wider text-white group-hover:text-[#FFD12E] transition-colors">
                  Open Strategy Wall <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </button>
        </section>

        {/* TOP 3 RACE PACE — SPACIOUS VERTICAL LIST */}
        <section>
          <div className="flex items-end justify-between border-b-2 border-[#262626] pb-3 mb-2">
            <h2 className="font-f1-wide text-2xl sm:text-3xl font-black text-white">
              Top Pace Leaders
            </h2>
            <button
              onClick={() => nav('drivers')}
              className="text-[12.5px] font-display font-extrabold uppercase tracking-wider text-[#E10600] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              Full Classification <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-[#222222]">
            {podium.map((d) => (
              <button
                key={d.driver_number}
                onClick={() => nav('drivers')}
                className="w-full py-5 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-[#0B0B0B] px-3 -mx-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-6">
                  <span className="font-f1-wide text-3xl font-black text-[#E10600] w-11">
                    P{d.pos}
                  </span>
                  <span
                    className="w-1 h-11 shrink-0"
                    style={{ backgroundColor: d.team_color }}
                  />
                  <div>
                    <div className="font-f1-wide text-xl sm:text-2xl font-black text-white leading-none">
                      {d.driver_name}
                    </div>
                    <div className="text-[13.5px] text-[#A8A8A8] mt-1.5">
                      {d.team} · Car #{d.driver_number}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-9 font-mono-num text-[14px]">
                  <div>
                    <span className="block text-[10px] text-[#737373] uppercase mb-0.5">Average Lap</span>
                    <span className="text-white font-bold">{d.average_fmt}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#737373] uppercase mb-0.5">Best Lap</span>
                    <span className={d.is_fastest_lap ? 'text-[#C875FF] font-bold' : 'text-[#00E676] font-bold'}>
                      {d.fastest_fmt}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* EDITORIAL STACKED SECTIONS WITH ALL REMAINING PHOTOS */}
        <section>
          <div className="border-t-4 border-[#E10600] pt-5 pb-4 border-b border-[#262626]">
            <h2 className="font-f1-wide text-2xl sm:text-3xl font-black text-white">
              Inside The Command Centre
            </h2>
            <p className="text-[15.5px] text-[#A8A8A8] mt-2 max-w-3xl leading-relaxed">
              Every section below covers one focused engineering view. Read the summary or open any feed directly to inspect interactive charts and race records.
            </p>
          </div>

          <div className="divide-y divide-[#1E1E1E]">
            {EDITORIAL_SECTIONS.map((item) => (
              <article key={item.id} className="f1-editorial-row py-8 px-3 -mx-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-7">
                  <div className="flex-1 max-w-3xl space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3 font-mono-num text-[11px] font-bold tracking-[0.14em]">
                      <span className="text-[#E10600]">{item.category}</span>
                      <span className="text-[#404040]">|</span>
                      <span className="text-[#808080]">{item.meta}</span>
                    </div>
                    <h3 className="font-f1-wide text-2xl sm:text-[26px] font-black text-white leading-tight">
                      <button
                        onClick={() => nav(item.id)}
                        className="text-left hover:text-[#E10600] transition-colors cursor-pointer"
                      >
                        {item.title}
                      </button>
                    </h3>
                    <p className="text-[15.5px] text-[#C4C4C4] leading-7">
                      {item.paragraph}
                    </p>
                    <button
                      onClick={() => nav(item.id)}
                      className="pt-1.5 inline-flex items-center gap-2 font-display text-[12.5px] font-black uppercase tracking-wider text-white hover:text-[#E10600] border-b border-[#404040] hover:border-[#E10600] pb-1 transition-colors cursor-pointer"
                    >
                      {item.cta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => nav(item.id)}
                    className="group shrink-0 w-full md:w-[300px] h-[180px] overflow-hidden border border-[#262626] hover:border-[#E10600] transition-colors cursor-pointer bg-[#0A0A0A]"
                  >
                    <img
                      src={item.thumb.src}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      style={{ objectPosition: item.thumb.pos ?? 'center' }}
                    />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CHARTS: AVERAGE PACE & TIRE SPLIT */}
        <section className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-7">
          <div className="bg-[#0A0A0A] border border-[#242424] border-t-2 border-t-[#E10600] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-f1-wide text-lg font-black text-white">
                Average Valid Lap Pace
              </h3>
              <span className="font-mono-num text-[10.5px] font-bold text-[#8C8C8C]">
                SECONDS · LOWER IS FASTER
              </span>
            </div>
            <div className="h-[290px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={drivers} margin={{ top: 8, right: 12, left: -10, bottom: 2 }}>
                  <CartesianGrid stroke="#1F1F1F" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="driver_code"
                    tick={{ fill: '#D4D4D4', fontSize: 10.5, fontFamily: 'Archivo', fontWeight: 700 }}
                    axisLine={{ stroke: '#333333' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['dataMin - 1', 'dataMax + 0.8']}
                    tick={{ fill: '#8C8C8C', fontSize: 10, fontFamily: 'JetBrains Mono' }}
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
                  <Bar dataKey="average_lap" radius={[2, 2, 0, 0]}>
                    {drivers.map((d) => (
                      <Cell key={d.driver_number} fill={d.team_color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#0A0A0A] border border-[#242424] border-t-2 border-t-[#E10600] p-6 flex flex-col justify-between">
            <h3 className="font-f1-wide text-lg font-black text-white mb-3">
              Tire Compound Split
            </h3>
            <div className="h-[220px] flex items-center">
              <ResponsiveContainer width="52%" height="100%">
                <PieChart>
                  <Pie
                    data={compounds}
                    dataKey="total_laps"
                    nameKey="compound"
                    innerRadius={54}
                    outerRadius={82}
                    stroke="#0A0A0A"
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
              <div className="flex-1 space-y-3 font-mono-num text-[12px]">
                {compounds.map((c) => (
                  <div
                    key={c.compound}
                    className="bg-[#121212] border border-[#262626] px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-display font-black text-white">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        {c.compound}
                      </span>
                      <span className="text-[#A8A8A8]">
                        {((c.total_laps / totalCompoundLaps) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-[11px] text-[#8C8C8C] mt-1">
                      {c.total_laps} laps · Avg {c.average_lap_time.toFixed(3)}s
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-[11.5px] font-semibold text-[#8C8C8C] pt-3.5 border-t border-[#242424] flex justify-between font-mono-num">
              <span>VER PEAK: {kpis.max_speed_ver} KM/H</span>
              <span>{kpis.total_stints} STINTS</span>
            </div>
          </div>
        </section>

        {/* FULL 20-DRIVER CLEAN EDITORIAL CLASSIFICATION */}
        <section>
          <div className="flex items-end justify-between border-b-2 border-[#262626] pb-3 mb-4">
            <h2 className="font-f1-wide text-xl sm:text-2xl font-black text-white">
              Full Race Field
            </h2>
            <button
              onClick={() => nav('drivers')}
              className="text-[12.5px] font-display font-extrabold uppercase tracking-wider text-[#E10600] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              Interactive Table <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#222222]">
            {drivers.map((d) => (
              <button
                key={d.driver_number}
                onClick={() => nav('compare')}
                className="border-r border-b border-[#222222] bg-[#070707] hover:bg-[#121212] p-4 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-num text-[#7A7A7A]">
                  <span>P{d.pos}</span>
                  <span style={{ color: d.team_color }}>#{d.driver_number}</span>
                </div>
                <div className="flex items-center gap-2.5 mt-1.5">
                  <span className="w-[3px] h-4 shrink-0" style={{ backgroundColor: d.team_color }} />
                  <span className="font-f1-wide text-[15px] font-black text-white truncate">
                    {d.driver_name}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[12px]">
                  <span className="text-[#8C8C8C] truncate">{d.team}</span>
                  <span className="font-mono-num text-white font-semibold shrink-0 ml-2">
                    {d.average_fmt}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* PREMIUM BRAND FOOTER */}
        <footer className="pt-8 mt-6 border-t border-[#222222] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/f1-logo.png" alt="Formula 1" className="h-8 w-auto object-contain opacity-95" />
            <span className="h-5 w-[1px] bg-[#2E2E2E]" />
            <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#8C8C8C]">
              Race Engineering Command Centre · Bahrain GP 2024
            </span>
          </div>
          <span className="font-mono-num text-[11px] text-[#707070]">
            OPENF1 SESSION 9472 · HISTORICAL RACE DATA
          </span>
        </footer>
      </div>
    </div>
  );
}
