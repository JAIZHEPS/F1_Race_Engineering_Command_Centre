import {
  Activity,
  BarChart3,
  ChevronDown,
  Clock,
  Columns2,
  Disc,
  Gauge,
  GitCompareArrows,
  Grid2x2,
  Info,
  LayoutDashboard,
  PanelLeft,
  Radio,
  Square,
  Timer,
  Users,
  Wind,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MonitorFrame } from './components/MonitorFrame';
import { TimingTowerRail } from './components/TimingTowerRail';
import { useApi } from './hooks/useApi';
import { MODULES } from './modules';
import type { LayoutMode, ModuleId, OverviewResponse } from './types';
import { AboutView } from './views/AboutView';
import { CompareView } from './views/CompareView';
import { DriversView } from './views/DriversView';
import { DrsView } from './views/DrsView';
import { GearsView } from './views/GearsView';
import { LapsView } from './views/LapsView';
import { OverviewView } from './views/OverviewView';
import { SectorsView } from './views/SectorsView';
import { SpeedView } from './views/SpeedView';
import { StrategyView } from './views/StrategyView';
import { ThrottleBrakeView } from './views/ThrottleBrakeView';
import { TiresView } from './views/TiresView';

const MODULE_ACCENTS: Record<ModuleId, string> = {
  overview: '#E10600',
  drivers: '#00D4FF',
  speed: '#E10600',
  throttle_brake: '#00E676',
  gears: '#FFD12E',
  drs: '#00D4FF',
  laps: '#B138FF',
  sectors: '#00E676',
  tires: '#E5E7EB',
  strategy: '#E10600',
  compare: '#00D4FF',
  about: '#737373',
};

// Clean, uncluttered primary header links (remaining 5 tucked cleanly into "More")
const PRIMARY_NAV: { id: ModuleId; label: string }[] = [
  { id: 'overview', label: 'Home' },
  { id: 'drivers', label: 'Results' },
  { id: 'speed', label: 'Telemetry' },
  { id: 'laps', label: 'Lap Times' },
  { id: 'sectors', label: 'Sectors' },
  { id: 'strategy', label: 'Strategy' },
  { id: 'compare', label: 'Compare' },
];

const MORE_NAV: { id: ModuleId; label: string; desc: string }[] = [
  { id: 'throttle_brake', label: 'Throttle & Brake', desc: 'VER #1 inputs & binary brake switch' },
  { id: 'gears', label: 'Gearbox Analysis', desc: 'Gears 1–8 distribution & speed envelope' },
  { id: 'drs', label: 'DRS State Monitor', desc: 'Confirmed ON / OFF / Eligible / Unknown' },
  { id: 'tires', label: 'Tire Performance', desc: 'HARD (C1) vs SOFT (C3) descriptive pace' },
  { id: 'about', label: 'About Project', desc: 'Data source, stack & documentation' },
];

const MODULE_ICONS: Record<ModuleId, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  drivers: Users,
  speed: Zap,
  throttle_brake: Gauge,
  gears: Activity,
  drs: Wind,
  laps: Clock,
  sectors: Timer,
  tires: Disc,
  strategy: BarChart3,
  compare: GitCompareArrows,
  about: Info,
};

function renderModule(id: ModuleId, onNavigate: (next: ModuleId) => void) {
  switch (id) {
    case 'overview':
      return <OverviewView onNavigate={onNavigate} />;
    case 'drivers':
      return <DriversView />;
    case 'speed':
      return <SpeedView />;
    case 'throttle_brake':
      return <ThrottleBrakeView />;
    case 'gears':
      return <GearsView />;
    case 'drs':
      return <DrsView />;
    case 'laps':
      return <LapsView />;
    case 'sectors':
      return <SectorsView />;
    case 'tires':
      return <TiresView />;
    case 'strategy':
      return <StrategyView />;
    case 'compare':
      return <CompareView />;
    case 'about':
      return <AboutView />;
  }
}

export function App() {
  const { data: overview } = useApi<OverviewResponse>('/api/overview');
  const [layout, setLayout] = useState<LayoutMode>('single');
  const [primaryModule, setPrimaryModule] = useState<ModuleId>('overview');
  const [dualModules, setDualModules] = useState<[ModuleId, ModuleId]>(['speed', 'strategy']);
  const [quadModules, setQuadModules] = useState<[ModuleId, ModuleId, ModuleId, ModuleId]>([
    'speed',
    'strategy',
    'tires',
    'compare',
  ]);
  const [maximizedSlot, setMaximizedSlot] = useState<number | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<number | null>(1);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleNavClick = (id: ModuleId) => {
    setMaximizedSlot(null);
    setMoreOpen(false);
    if (layout === 'dual') {
      setDualModules([id, dualModules[1] === id ? 'strategy' : dualModules[1]]);
    } else if (layout === 'quad') {
      setQuadModules([id, quadModules[1], quadModules[2], quadModules[3]]);
    } else {
      setPrimaryModule(id);
    }
  };

  const activeNavId: ModuleId =
    layout === 'dual'
      ? dualModules[0]
      : layout === 'quad'
        ? quadModules[0]
        : primaryModule;

  const isMoreActive = MORE_NAV.some((item) => item.id === activeNavId);

  const tickerItems = overview?.ticker ?? [
    'BAHRAIN GRAND PRIX 2024 · SESSION KEY 9472',
    'CIRCUIT: 5.412 KM · 15 TURNS · 3 DRS ZONES',
    'WINNER: MAX VERSTAPPEN (GRAND CHELEM · FASTEST LAP 1:32.608)',
  ];

  const isEditorialHome = layout === 'single' && primaryModule === 'overview';

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-black text-white">
      {/* BROADER OFFICIAL FORMULA1.COM RED PRIMARY HEADER (80px) */}
      <header className="h-20 shrink-0 bg-[#E10600] text-white flex items-center justify-between px-5 sm:px-8 z-30 shadow-lg">
        <div className="flex items-center gap-8 min-w-0">
          <button
            onClick={() => {
              setLayout('single');
              setPrimaryModule('overview');
              setMaximizedSlot(null);
            }}
            className="flex items-center gap-3.5 shrink-0 cursor-pointer"
            title="Return to Home"
          >
            <span className="font-f1-wide italic font-black text-[38px] tracking-[-0.06em] leading-none text-white">
              F1
            </span>
            <span className="hidden sm:block h-9 w-[2px] bg-white/40" />
            <span className="hidden sm:block text-left leading-[1.08]">
              <span className="block font-display text-[14px] font-black uppercase tracking-[0.14em]">
                Race Engineering
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/90 mt-0.5">
                Command Centre
              </span>
            </span>
          </button>

          {/* Clean, spacious 7-link primary nav + More dropdown */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {PRIMARY_NAV.map((link) => {
              const isActive = activeNavId === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-3.5 py-2.5 text-[13.5px] font-extrabold uppercase tracking-wide whitespace-nowrap transition-colors cursor-pointer border-b-[3px] ${
                    isActive
                      ? 'border-white text-white bg-black/20'
                      : 'border-transparent text-white/92 hover:text-white hover:bg-black/10'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}

            <div className="relative" ref={moreRef}>
              <button
                onClick={() => setMoreOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-3.5 py-2.5 text-[13.5px] font-extrabold uppercase tracking-wide whitespace-nowrap transition-colors cursor-pointer border-b-[3px] ${
                  isMoreActive || moreOpen
                    ? 'border-white text-white bg-black/20'
                    : 'border-transparent text-white/92 hover:text-white hover:bg-black/10'
                }`}
              >
                More
                <ChevronDown className={`w-4 h-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              </button>

              {moreOpen && (
                <div className="absolute left-0 top-full mt-1 w-72 bg-[#0A0A0A] border border-[#2E2E2E] shadow-2xl py-1.5 z-50">
                  {MORE_NAV.map((item) => {
                    const active = activeNavId === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full text-left px-4 py-2.5 transition-colors cursor-pointer border-l-2 ${
                          active
                            ? 'bg-[#1A1A1A] border-[#E10600]'
                            : 'border-transparent hover:bg-[#141414]'
                        }`}
                      >
                        <div className="font-display text-[13px] font-extrabold uppercase tracking-wide text-white">
                          {item.label}
                        </div>
                        <div className="text-[11.5px] text-[#9A9A9A] mt-0.5">
                          {item.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-black/30 font-mono-num text-[11.5px] font-bold tracking-wider">
            <Radio className="w-3.5 h-3.5 text-[#00E676] pulse-dot" />
            BAHRAIN 2024
          </span>
        </div>
      </header>

      {/* BROADER SECONDARY SESSION & MULTI-FRAME WALL BAR (48px) */}
      <div className="h-12 shrink-0 bg-[#080808] border-b border-[#242424] px-5 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 font-mono-num text-[11.5px] text-[#A8A8A8] overflow-hidden">
          <span className="font-display font-black uppercase text-white tracking-wider truncate">
            Bahrain International Circuit · Sakhir
          </span>
          <span className="hidden sm:inline text-[#3D3D3D]">|</span>
          <span className="hidden sm:inline">5.412 KM · 15 TURNS · 3 DRS ZONES</span>
          <span className="hidden xl:inline text-[#3D3D3D]">|</span>
          <span className="hidden xl:inline text-white font-semibold">SESSION 9472</span>
        </div>

        <div className="flex items-center gap-1 bg-[#111111] border border-[#2A2A2A] p-0.5 shrink-0">
          {(
            [
              ['single', 'Single', Square],
              ['broadcast', 'Broadcast', PanelLeft],
              ['dual', 'Dual', Columns2],
              ['quad', 'Quad 2×2', Grid2x2],
            ] as const
          ).map(([mode, label, Icon]) => (
            <button
              key={mode}
              onClick={() => {
                setLayout(mode);
                setMaximizedSlot(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11.5px] font-display font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                layout === mode
                  ? 'bg-[#E10600] text-white'
                  : 'text-[#A8A8A8] hover:text-white hover:bg-[#1F1F1F]'
              }`}
              title={`Switch to ${label} frame layout`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* MOBILE / TABLET SCROLL NAV */}
      <div className="lg:hidden shrink-0 bg-[#0A0A0A] border-b border-[#242424] px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
        {MODULES.map((m) => {
          const Icon = MODULE_ICONS[m.id];
          const isActive = activeNavId === m.id;
          return (
            <button
              key={m.id}
              onClick={() => handleNavClick(m.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11.5px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'bg-[#E10600] text-white' : 'text-[#A8A8A8] hover:text-white hover:bg-[#1A1A1A]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {m.shortLabel}
            </button>
          );
        })}
      </div>

      {/* MAIN MULTI-FRAME STAGE */}
      <main className={`flex-1 min-h-0 pitwall-canvas overflow-hidden ${isEditorialHome ? 'p-0' : 'p-3 sm:p-4'}`}>
        {layout === 'single' && (
          <div className="h-full">
            <MonitorFrame
              slotLabel="MON-01"
              moduleId={primaryModule}
              onChangeModule={setPrimaryModule}
              accentColor={MODULE_ACCENTS[primaryModule]}
              hideHeader={isEditorialHome}
            >
              {renderModule(primaryModule, handleNavClick)}
            </MonitorFrame>
          </div>
        )}

        {layout === 'broadcast' && (
          <div className="h-full grid grid-cols-1 xl:grid-cols-[270px_1fr] gap-3 min-h-0">
            <div className="hidden xl:block h-full min-h-0">
              <TimingTowerRail
                drivers={overview?.drivers ?? []}
                selectedDriver={selectedDriver}
                onSelectDriver={setSelectedDriver}
              />
            </div>
            <div className="h-full min-h-0">
              <MonitorFrame
                slotLabel="MAIN-01"
                moduleId={primaryModule}
                onChangeModule={setPrimaryModule}
                accentColor={MODULE_ACCENTS[primaryModule]}
              >
                {renderModule(primaryModule, handleNavClick)}
              </MonitorFrame>
            </div>
          </div>
        )}

        {layout === 'dual' && (
          <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-3 min-h-0">
            {maximizedSlot === null ? (
              dualModules.map((modId, idx) => (
                <div key={idx} className="h-full min-h-0">
                  <MonitorFrame
                    slotLabel={`CAM-0${idx + 1}`}
                    moduleId={modId}
                    compact
                    accentColor={MODULE_ACCENTS[modId]}
                    onChangeModule={(next) => {
                      const copy: [ModuleId, ModuleId] = [...dualModules];
                      copy[idx] = next;
                      setDualModules(copy);
                    }}
                    onToggleMaximize={() => setMaximizedSlot(idx)}
                  >
                    {renderModule(modId, handleNavClick)}
                  </MonitorFrame>
                </div>
              ))
            ) : (
              <div className="h-full col-span-full min-h-0">
                <MonitorFrame
                  slotLabel={`CAM-0${maximizedSlot + 1}`}
                  moduleId={dualModules[maximizedSlot]}
                  isMaximized
                  accentColor={MODULE_ACCENTS[dualModules[maximizedSlot]]}
                  onChangeModule={(next) => {
                    const copy: [ModuleId, ModuleId] = [...dualModules];
                    copy[maximizedSlot] = next;
                    setDualModules(copy);
                  }}
                  onToggleMaximize={() => setMaximizedSlot(null)}
                >
                  {renderModule(dualModules[maximizedSlot], handleNavClick)}
                </MonitorFrame>
              </div>
            )}
          </div>
        )}

        {layout === 'quad' && (
          <div className="h-full grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-3 min-h-0">
            {maximizedSlot === null ? (
              quadModules.map((modId, idx) => (
                <div key={idx} className="h-full min-h-0">
                  <MonitorFrame
                    slotLabel={`WALL-0${idx + 1}`}
                    moduleId={modId}
                    compact
                    accentColor={MODULE_ACCENTS[modId]}
                    onChangeModule={(next) => {
                      const copy: [ModuleId, ModuleId, ModuleId, ModuleId] = [...quadModules];
                      copy[idx] = next;
                      setQuadModules(copy);
                    }}
                    onToggleMaximize={() => setMaximizedSlot(idx)}
                  >
                    {renderModule(modId, handleNavClick)}
                  </MonitorFrame>
                </div>
              ))
            ) : (
              <div className="h-full col-span-full row-span-full min-h-0">
                <MonitorFrame
                  slotLabel={`WALL-0${maximizedSlot + 1}`}
                  moduleId={quadModules[maximizedSlot]}
                  isMaximized
                  accentColor={MODULE_ACCENTS[quadModules[maximizedSlot]]}
                  onChangeModule={(next) => {
                    const copy: [ModuleId, ModuleId, ModuleId, ModuleId] = [...quadModules];
                    copy[maximizedSlot] = next;
                    setQuadModules(copy);
                  }}
                  onToggleMaximize={() => setMaximizedSlot(null)}
                >
                  {renderModule(quadModules[maximizedSlot], handleNavClick)}
                </MonitorFrame>
              </div>
            )}
          </div>
        )}
      </main>

      {/* BOTTOM TICKER BAR */}
      <footer className="h-8 shrink-0 bg-black border-t border-[#242424] flex items-center overflow-hidden">
        <div className="px-3.5 h-full flex items-center bg-[#E10600] text-white font-display font-black text-[11px] uppercase tracking-[0.14em] shrink-0">
          LIVE FEED
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="ticker-track font-mono-num text-[11px] text-[#CFCFCF]">
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <span key={i} className="inline-flex items-center gap-4 px-5 whitespace-nowrap">
                <span>{item}</span>
                <span className="text-[#E10600]">◆</span>
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
