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
  thumb?: { src: string; pos?: string };
}[] = [
  {
    id: 'drivers',
    category: 'TIMING & CLASSIFICATION',
    title: 'Driver Performance & Full-Field Pace Rankings',
    paragraph:
      'Review every driver across the 2024 Bahrain Grand Prix with valid non-pit-out race laps filtered cleanly. Compare average pace, fastest single lap, slowest lap, speed-trap figures, and team-by-team performance in one sortable timing sheet.',
    meta: '20 DRIVERS · 1,086 VALID LAPS',
    cta: 'View Timing Sheet',
    thumb: { src: '/frame-leclerc-win.jpg', pos: 'center 25%' },
  },
  {
    id: 'throttle_brake',
    category: 'DRIVER INPUTS',
    title: 'Throttle Trace & Recorded Braking Frequency',
    paragraph:
      'Inspect how Max Verstappen managed full-throttle deployment and braking zones across the entire session. Throttle bands break down accelerator usage from lift-and-coast to flat-out straights, alongside clear reporting on the binary brake switch signal.',
    meta: 'CAR #1 VER · 34,819 SAMPLES',
    cta: 'Open Throttle & Brake',
    thumb: { src: '/frame-verstappen.jpg', pos: 'center 20%' },
  },
  {
    id: 'gears',
    category: 'POWERTRAIN & GEARBOX',
    title: 'Gear Usage Distribution & Speed Envelope',
    paragraph:
      'Explore recorded samples across gears one through eight with neutral gear separated so stationary grid periods never distort on-track figures. Paired speed-per-gear charts highlight the acceleration band and top-end gearing around Sakhir.',
    meta: '8-SPEED GEARBOX · NEUTRAL SEPARATED',
    cta: 'Inspect Gearbox',
    thumb: { src: '/frame-cockpit-entry.png', pos: 'center 30%' },
  },
  {
    id: 'drs',
    category: 'AERODYNAMICS',
    title: 'DRS State Breakdown & Activation Timeline',
    paragraph:
      'Examine confirmed active DRS, confirmed inactive states, eligible detection points, and indeterminate telemetry codes transparently. Toggle between logarithmic and linear views to inspect how rare open-wing events map to car speed.',
    meta: 'CODES 0–14 CLASSIFIED',
    cta: 'Open DRS Monitor',
  },
  {
    id: 'laps',
    category: 'RACE PACE',
    title: 'Lap-by-Lap Pace Evolution & Outlier Control',
    paragraph:
      'Follow field mean, median, and fastest lap progression as fuel burns off through the 57-lap race. Paginated rankings keep ten drivers per screen for clean readability, with a one-click toggle to evaluate pace with or without extreme outlier laps.',
    meta: 'PAGINATED 10 PER PAGE',
    cta: 'Analyze Lap Times',
    thumb: { src: '/frame-grid-start.jpg', pos: 'center 62%' },
  },
  {
    id: 'sectors',
    category: 'SECTOR TIMING',
    title: 'Sector 1, Sector 2 & Sector 3 Benchmarks',
    paragraph:
      'Break down Bahrain International Circuit into its three distinct sectors — power-sensitive straights, technical middle corners, and final-sector traction. View the quickest average driver in each sector and inspect the stacked composite lap total.',
    meta: '3 TIMED SECTORS',
    cta: 'Compare Sectors',
    thumb: { src: '/frame-circuit-tower.png', pos: 'center 42%' },
  },
  {
    id: 'tires',
    category: 'COMPOUND ANALYSIS',
    title: 'Hard vs Soft Tire Performance & Stint Curves',
    paragraph:
      'Track descriptive pace differences between the HARD and SOFT compounds recorded across the race. Compare driver-level compound deltas, lap-number progression curves, and every individual stint average with an interactive outlier sensitivity toggle.',
    meta: 'HARD & SOFT COMPOUNDS',
    cta: 'Open Tire Analytics',
  },
  {
    id: 'compare',
    category: 'HEAD-TO-HEAD',
    title: 'Multi-Driver Comparison & Speed-Trap Overlay',
    paragraph:
      'Select between two and five drivers to compare average pace, fastest lap, sector times, tire compound means, and lap-record speed traps side by side. Synchronized lap-by-lap line traces make undercut timing and stint drop-off immediately visible.',
    meta: '2–5 DRIVERS OVERLAY',
    cta: 'Launch Comparison',
  },
];

export function OverviewView({ onNavigate }: OverviewViewProps) {
  const { data, loading, error } = useApi<OverviewResponse>('/api/overview');

  if (loading) {
    return (
      <div className="p-8 font-display uppercase text-sm tracking-widest text-[#8C8C8C]">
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
    <div className="bg-black pb-12">
      {/* HERO FRONT PAGE — FULL-BLEED DRIVERS PHOTO */}
      <section className="relative w-full overflow-hidden border-b-4 border-[#E10600] bg-black">
        <div className="relative w-full h-[390px] sm:h-[480px] lg:h-[560px]">
          <img
            src="/hero-drivers.jpg"
            alt="Formula 1 Drivers Grid"
            className="w-full h-full object-cover object-[center_18%]"
          />
          <div className="f1-hero-vignette absolute inset-0" />

          <div className="absolute top-4 left-4 sm:top-6 sm:left-8 flex flex-wrap items-center gap-2">
            <span className="f1-slant inline-flex items-center px-3 py-1 bg-[#E10600] text-white font-display text-[11px] font-black tracking-[0.14em] uppercase">
              <span>FORMULA 1 · RACE ANALYTICS</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-black/80 border border-white/25 font-mono-num text-[11px] font-bold text-white">
              <span className="w-2 h-2 rounded-full bg-[#00E676] pulse-dot" />
              {event.event_name.toUpperCase()} · KEY {event.session_key}
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 px-4 sm:px-8 pb-7 sm:pb-10">
            <div className="max-w-5xl">
              <div className="font-mono-num text-[11px] sm:text-[12px] font-bold tracking-[0.2em] text-[#FFD12E] uppercase mb-2">
                {event.circuit} · {event.location} · {event.date}
              </div>
              <h1 className="font-f1-wide text-3xl sm:text-5xl lg:text-[62px] font-black leading-[0.95] text-white">
                RACE ENGINEERING
                <br />
                <span className="text-[#E10600]">COMMAND</span> CENTRE
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] sm:text-[17px] text-[#E5E5E5] leading-snug">
                Full-field lap timing, car telemetry, sector splits, and tire strategy built directly from historical OpenF1 race data.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => nav('speed')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E10600] hover:bg-[#FF1E16] text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Explore Telemetry
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => nav('strategy')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-black/85 hover:bg-[#1C1C1C] border border-white/40 text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Strategy Wall
                </button>
                <button
                  onClick={() => nav('compare')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-transparent hover:bg-white/10 border border-white/30 text-white font-display text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Compare Drivers
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 sm:px-8 max-w-[1380px] mx-auto mt-10 space-y-12">
        {/* SESSION NUMBERS — CLEAN HORIZONTAL EDITORIAL BAR (NOT AI BOXES) */}
        <section className="border-t-4 border-[#E10600] pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
            <h2 className="font-f1-wide text-2xl sm:text-3xl font-black text-white">
              Session Snapshot
            </h2>
            <span className="font-mono-num text-[11px] text-[#8C8C8C] uppercase">
              {event.event_name} · {event.race_laps} Laps
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#262626] divide-y lg:divide-y-0 lg:divide-x divide-[#262626]">
            {[
              { label: 'Drivers Classified', value: `${kpis.total_drivers}`, sub: 'Full starting field' },
              { label: 'Lap Records', value: kpis.total_laps.toLocaleString(), sub: `${kpis.valid_laps.toLocaleString()} valid race laps` },
              { label: 'Telemetry Samples', value: kpis.telemetry_records.toLocaleString(), sub: 'Max Verstappen (#1 VER)' },
              { label: 'Fastest Lap', value: kpis.fastest_lap_fmt, sub: `${kpis.fastest_driver_code} · Lap ${kpis.fastest_lap_number}` },
            ].map((item, i) => (
              <div key={item.label} className={`py-5 ${i > 0 ? 'lg:pl-7' : ''} pr-4`}>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8C8C8C]">
                  {item.label}
                </div>
                <div className="font-display text-[32px] sm:text-[36px] font-black text-white leading-none mt-1.5">
                  {item.value}
                </div>
                <div className="text-[12.5px] text-[#A8A8A8] mt-1.5">{item.sub}</div>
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
            <div className="relative h-[260px] sm:h-[320px] w-full">
              <img
                src="/frame-race-pack.jpg"
                alt="Formula 1 cars racing down the main straight under lights"
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="f1-frame-scrim absolute inset-0" />
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 max-w-2xl">
                <span className="font-mono-num text-[11px] font-bold tracking-[0.16em] text-[#E10600] uppercase">
                  Telemetry Frame 01 · Car #1 VER
                </span>
                <h2 className="font-f1-wide text-2xl sm:text-4xl font-black text-white leading-[0.98] mt-2">
                  Speed, RPM &amp; Full-Race Telemetry Trace
                </h2>
                <p className="text-[14px] sm:text-[15.5px] text-[#DEDEDE] mt-3 leading-relaxed">
                  Dive into 34,819 telemetry samples tracking speed, engine RPM, throttle application, gear shifts, and DRS zones. Switch between full-session data and moving-only samples with adjustable aggregation windows.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 font-display text-[12px] font-black uppercase tracking-wider text-white group-hover:text-[#E10600] transition-colors">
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
            <div className="relative h-[260px] sm:h-[320px] w-full">
              <img
                src="/frame-celebration.jpg"
                alt="Formula 1 team celebrating P1 finish"
                className="w-full h-full object-cover object-[center_22%] transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="f1-frame-scrim absolute inset-0" />
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 max-w-2xl">
                <span className="font-mono-num text-[11px] font-bold tracking-[0.16em] text-[#FFD12E] uppercase">
                  Strategy Frame 02 · Pit Wall
                </span>
                <h2 className="font-f1-wide text-2xl sm:text-4xl font-black text-white leading-[0.98] mt-2">
                  Race Strategy &amp; Tire Stint Sequences
                </h2>
                <p className="text-[14px] sm:text-[15.5px] text-[#DEDEDE] mt-3 leading-relaxed">
                  Explore how all twenty drivers managed their race through 63 recorded tire stints. Compare HARD and SOFT stint lengths, compound sequences, and lap-boundary pit-stop transitions across the complete 57-lap distance.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 font-display text-[12px] font-black uppercase tracking-wider text-white group-hover:text-[#FFD12E] transition-colors">
                  Open Strategy Wall <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </button>
        </section>

        {/* TOP 3 RACE PACE — CLEAN EDITORIAL LIST STRIP */}
        <section>
          <div className="flex items-end justify-between border-b-2 border-[#262626] pb-2.5 mb-1">
            <h2 className="font-f1-wide text-2xl sm:text-3xl font-black text-white">
              Top Pace Leaders
            </h2>
            <button
              onClick={() => nav('drivers')}
              className="text-[12px] font-display font-extrabold uppercase tracking-wider text-[#E10600] hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              Full Classification <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#222222]">
            {podium.map((d) => (
              <button
                key={d.driver_number}
                onClick={() => nav('drivers')}
                className="w-full py-4 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-[#0C0C0C] px-2 -mx-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-5">
                  <span className="font-f1-wide text-3xl font-black text-[#E10600] w-10">
                    P{d.pos}
                  </span>
                  <span
                    className="w-1 h-10 shrink-0"
                    style={{ backgroundColor: d.team_color }}
                  />
                  <div>
                    <div className="font-f1-wide text-xl sm:text-2xl font-black text-white leading-none">
                      {d.driver_name}
                    </div>
                    <div className="text-[13px] text-[#A8A8A8] mt-1">
                      {d.team} · Car #{d.driver_number}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-7 font-mono-num text-[13px]">
                  <div>
                    <span className="block text-[10px] text-[#707070] uppercase">Average Lap</span>
                    <span className="text-white font-bold">{d.average_fmt}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#707070] uppercase">Best Lap</span>
                    <span className={d.is_fastest_lap ? 'text-[#C875FF] font-bold' : 'text-[#00E676] font-bold'}>
                      {d.fastest_fmt}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* SEPARATE VERTICAL PARAGRAPH LIST (REPLACES AI-LOOKING ICON CARDS) */}
        <section>
          <div className="border-t-4 border-[#E10600] pt-4 pb-3 border-b border-[#262626]">
            <h2 className="font-f1-wide text-2xl sm:text-3xl font-black text-white">
              Inside The Command Centre
            </h2>
            <p className="text-[14.5px] text-[#A8A8A8] mt-1.5 max-w-3xl">
              Every analytical module below reads directly from the pre-processed Bahrain Grand Prix dataset. Select any heading to open its interactive telemetry, timing, or strategy view.
            </p>
          </div>

          <div className="divide-y divide-[#222222]">
            {EDITORIAL_SECTIONS.map((item) => (
              <article key={item.id} className="py-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex-1 max-w-3xl space-y-2">
                    <div className="flex flex-wrap items-center gap-3 font-mono-num text-[10.5px] font-bold tracking-[0.14em]">
                      <span className="text-[#E10600]">{item.category}</span>
                      <span className="text-[#404040]">|</span>
                      <span className="text-[#808080]">{item.meta}</span>
                    </div>
                    <h3 className="font-f1-wide text-xl sm:text-[24px] font-black text-white leading-tight">
                      <button
                        onClick={() => nav(item.id)}
                        className="text-left hover:text-[#E10600] transition-colors cursor-pointer"
                      >
                        {item.title}
                      </button>
                    </h3>
                    <p className="text-[15px] text-[#BFBFBF] leading-relaxed">
                      {item.paragraph}
                    </p>
                    <button
                      onClick={() => nav(item.id)}
                      className="mt-2 inline-flex items-center gap-2 font-display text-[12px] font-black uppercase tracking-wider text-white hover:text-[#E10600] border-b border-[#404040] hover:border-[#E10600] pb-1 transition-colors cursor-pointer"
                    >
                      {item.cta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {item.thumb && (
                    <button
                      onClick={() => nav(item.id)}
                      className="group shrink-0 w-full md:w-[270px] h-[160px] overflow-hidden border border-[#262626] hover:border-[#E10600] transition-colors cursor-pointer bg-[#0A0A0A]"
                    >
                      <img
                        src={item.thumb.src}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        style={{ objectPosition: item.thumb.pos ?? 'center' }}
                      />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CHARTS SECTION: PACE OVERVIEW & TIRE SPLIT */}
        <section className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-6 pt-2">
          <div className="bg-[#0A0A0A] border border-[#242424] border-t-2 border-t-[#E10600] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-f1-wide text-lg font-black text-white">
                Average Valid Lap Pace
              </h3>
              <span className="font-mono-num text-[10px] font-bold text-[#8C8C8C]">
                SECONDS · LOWER IS FASTER
              </span>
            </div>
            <div className="h-[270px]">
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

          <div className="bg-[#0A0A0A] border border-[#242424] border-t-2 border-t-[#E10600] p-5 flex flex-col justify-between">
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
              <div className="flex-1 space-y-2.5 font-mono-num text-[11.5px]">
                {compounds.map((c) => (
                  <div
                    key={c.compound}
                    className="bg-[#121212] border border-[#262626] px-3 py-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-display font-black text-white">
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
                    <div className="text-[10.5px] text-[#8C8C8C] mt-1">
                      {c.total_laps} laps · Avg {c.average_lap_time.toFixed(3)}s
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-[11px] font-semibold text-[#8C8C8C] pt-3 border-t border-[#242424] flex justify-between font-mono-num">
              <span>VER PEAK: {kpis.max_speed_ver} KM/H</span>
              <span>{kpis.total_stints} STINTS</span>
            </div>
          </div>
        </section>

        {/* FULL 20-DRIVER CLEAN EDITORIAL CLASSIFICATION LIST */}
        <section>
          <div className="flex items-end justify-between border-b-2 border-[#262626] pb-2.5 mb-3">
            <h2 className="font-f1-wide text-xl sm:text-2xl font-black text-white">
              Full Race Field
            </h2>
            <button
              onClick={() => nav('drivers')}
              className="text-[12px] font-display font-extrabold uppercase tracking-wider text-[#E10600] hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              Interactive Table <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#222222]">
            {drivers.map((d) => (
              <button
                key={d.driver_number}
                onClick={() => nav('compare')}
                className="border-r border-b border-[#222222] bg-[#070707] hover:bg-[#121212] p-3.5 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[10.5px] font-mono-num text-[#7A7A7A]">
                  <span>P{d.pos}</span>
                  <span style={{ color: d.team_color }}>#{d.driver_number}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-[3px] h-4 shrink-0" style={{ backgroundColor: d.team_color }} />
                  <span className="font-f1-wide text-[15px] font-black text-white truncate">
                    {d.driver_name}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11.5px]">
                  <span className="text-[#8C8C8C] truncate">{d.team}</span>
                  <span className="font-mono-num text-white font-semibold shrink-0 ml-2">
                    {d.average_fmt}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
