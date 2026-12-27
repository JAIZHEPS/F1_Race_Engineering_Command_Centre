import {
  Activity,
  BarChart3,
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
import { useState } from 'react';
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
  about: '#7F7F99',
};

const TOP_NAV_LINKS: { id: ModuleId; label: string }[] = [
  { id: 'overview', label: 'Latest' },
  { id: 'drivers', label: 'Results' },
  { id: 'speed', label: 'Telemetry' },
  { id: 'throttle_brake', label: 'Inputs' },
  { id: 'gears', label: 'Gearbox' },
  { id: 'drs', label: 'DRS' },
  { id: 'laps', label: 'Lap Times' },
  { id: 'sectors', label: 'Sectors' },
  { id: 'tires', label: 'Tires' },
  { id: 'strategy', label: 'Strategy' },
  { id: 'compare', label: 'Compare' },
  { id: 'about', label: 'About' },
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
  // Open on full-width official F1-style front page showcasing the drivers hero photo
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

  const handleNavClick = (id: ModuleId) => {
    setMaximizedSlot(null);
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

  const tickerItems = overview?.ticker ?? [
    'BAHRAIN GRAND PRIX 2024 · SESSION KEY 9472',
    'DATA SOURCE: OPENF1 HISTORICAL API',
    '20 DRIVERS · 1,129 LAP RECORDS · 34,819 VER TELEMETRY SAMPLES',
  ];

  const isEditorialHome = layout === 'single' && primaryModule === 'overview';

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#15151E] text-white">
      {/* OFFICIAL FORMULA1.COM RED PRIMARY NAVIGATION BAR */}
      <header className="h-14 shrink-0 bg-[#E10600] text-white flex items-center justify-between px-4 sm:px-6 shadow-md z-20">
        <div className="flex items-center gap-6 min-w-0">
          {/* Stylized F1 Brand Mark */}
          <button
            onClick={() => {
              setLayout('single');
              setPrimaryModule('overview');
              setMaximizedSlot(null);
            }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
            title="Return to Home"
          >
            <span className="font-f1-wide italic font-black text-[28px] tracking-[-0.06em] leading-none text-white drop-shadow-sm">
              F1
            </span>
            <span className="hidden sm:block h-6 w-[1.5px] bg-white/40" />
            <span className="hidden sm:block text-left leading-[1.05]">
              <span className="block font-display text-[11px] font-black uppercase tracking-[0.14em]">
                Race Engineering
              </span>
              <span className="block text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/85">
                Command Centre
              </span>
            </span>
          </button>

          {/* Horizontal Bold Uppercase Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 overflow-x-auto">
            {TOP_NAV_LINKS.map((link) => {
              const isActive = activeNavId === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-2.5 py-1.5 text-[12.5px] font-bold uppercase tracking-wide whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
                    isActive
                      ? 'border-white text-white bg-black/15 rounded-t'
                      : 'border-transparent text-white/90 hover:text-white hover:bg-black/10 rounded'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Quick Session Pill */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/25 font-mono-num text-[10.5px] font-bold tracking-wider">
            <Radio className="w-3.5 h-3.5 text-[#00E676] pulse-dot" />
            BAHRAIN 2024
          </span>
        </div>
      </header>

      {/* SECONDARY CHARCOAL TELEMETRY & MULTI-FRAME WALL SWITCHER BAR */}
      <div className="h-10 shrink-0 bg-[#12121A] border-b border-[#2B2B3C] px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono-num text-[10.5px] text-[#B6B6C9] overflow-hidden">
          <span className="font-display font-black uppercase text-white tracking-wider truncate">
            Bahrain International Circuit
          </span>
          <span className="hidden sm:inline text-[#4A4A63]">|</span>
          <span className="hidden sm:inline text-[#00D4FF] font-bold">SESSION 9472</span>
          <span className="hidden md:inline text-[#4A4A63]">|</span>
          <span className="hidden md:inline">RACE · 57 LAPS</span>
        </div>

        {/* Multi-Frame Wall Mode Controls */}
        <div className="flex items-center gap-1 bg-[#1E1E2B] border border-[#333346] rounded-md p-0.5 shrink-0">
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
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-display font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                layout === mode
                  ? 'bg-[#E10600] text-white'
                  : 'text-[#B6B6C9] hover:text-white hover:bg-[#2A2A3D]'
              }`}
              title={`Switch to ${label} frame layout`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* MOBILE / TABLET SECONDARY ICON NAV (shown below xl) */}
      <div className="xl:hidden shrink-0 bg-[#181823] border-b border-[#2B2B3C] px-2 py-1.5 flex items-center gap-1 overflow-x-auto">
        {MODULES.map((m) => {
          const Icon = MODULE_ICONS[m.id];
          const isActive = activeNavId === m.id;
          return (
            <button
              key={m.id}
              onClick={() => handleNavClick(m.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'bg-[#E10600] text-white' : 'text-[#B6B6C9] hover:text-white hover:bg-[#252536]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {m.shortLabel}
            </button>
          );
        })}
      </div>

      {/* MAIN MULTI-FRAME STAGE */}
      <main className={`flex-1 min-h-0 pitwall-canvas overflow-hidden ${isEditorialHome ? 'p-0' : 'p-2.5 sm:p-3'}`}>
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
          <div className="h-full grid grid-cols-1 xl:grid-cols-[260px_1fr] gap-2.5 min-h-0">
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
          <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-2.5 min-h-0">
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
          <div className="h-full grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-2.5 min-h-0">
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

      {/* BOTTOM OFFICIAL-STYLE TICKER BAR */}
      <footer className="h-7 shrink-0 bg-[#0E0E15] border-t border-[#2B2B3C] flex items-center overflow-hidden">
        <div className="px-3 h-full flex items-center bg-[#E10600] text-white font-display font-black text-[10.5px] uppercase tracking-[0.14em] shrink-0">
          LIVE FEED
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="ticker-track font-mono-num text-[10.5px] text-[#D4D4E4]">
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
