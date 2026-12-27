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

const MODULE_ACCENTS: Record<ModuleId, string> = {
  overview: '#E10600',
  drivers: '#00D4FF',
  speed: '#E10600',
  throttle_brake: '#00E676',
  gears: '#FFB703',
  drs: '#00D4FF',
  laps: '#A855F7',
  sectors: '#00E676',
  tires: '#E5E7EB',
  strategy: '#E10600',
  compare: '#00D4FF',
  about: '#64748B',
};

function renderModule(id: ModuleId) {
  switch (id) {
    case 'overview':
      return <OverviewView />;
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
  // Default to authentic Broadcast Multi-Frame view (Timing Tower + Primary Stage + Secondary Panel)
  const [layout, setLayout] = useState<LayoutMode>('broadcast');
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

  const handleDriverSelect = (driverNumber: number) => {
    setSelectedDriver(driverNumber);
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

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#07090E] text-[#F1F5F9]">
      {/* TOP PIT-WALL TELEMETRY BAR */}
      <header className="h-12 shrink-0 flex items-center justify-between gap-3 px-3 bg-[#090D16] border-b border-[#1E2736] relative">
        <div className="f1-stripe absolute top-0 left-0 w-24 h-[2px]" />

        {/* Left: Brand & Session */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-[#E10600] text-white font-display font-extrabold text-[12px] tracking-wider">
              F1
            </span>
            <div className="leading-none hidden sm:block">
              <div className="font-display text-[13px] font-bold tracking-wide text-white">
                RACE ENGINEERING <span className="text-[#E10600]">WALL</span>
              </div>
              <div className="font-mono-num text-[9px] tracking-[0.14em] text-[#64748B] mt-0.5">
                BAHRAIN GP 2024 · R01
              </div>
            </div>
          </div>

          <span className="hidden md:block h-5 w-px bg-[#1E2736]" />

          <div className="hidden md:flex items-center gap-2 font-mono-num text-[10.5px] text-[#94A3B8]">
            <Radio className="w-3.5 h-3.5 text-[#00E676] pulse-dot" />
            <span className="text-[#F1F5F9] font-semibold">SAKHIR</span>
            <span className="text-[#475569]">·</span>
            <span>RACE</span>
            <span className="text-[#475569]">·</span>
            <span className="text-[#00D4FF]">KEY 9472</span>
          </div>
        </div>

        {/* Center/Right: Multi-Frame Layout Switcher */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 bg-[#0F1522] border border-[#222E42] rounded-md p-0.5">
            {(
              [
                ['broadcast', 'Broadcast', PanelLeft],
                ['single', 'Single', Square],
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
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                  layout === mode
                    ? 'bg-[#E10600] text-white'
                    : 'text-[#8B9BB4] hover:text-white hover:bg-[#192335]'
                }`}
                title={`Switch to ${label} frame layout`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{label}</span>
              </button>
            ))}
          </div>

          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#101624] border border-[#222E42] font-mono-num text-[10.5px]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]" />
            <span className="text-[#CBD5E1]">OPENF1</span>
            <span className="text-[#64748B]">LOCAL</span>
          </div>
        </div>
      </header>

      {/* BODY: Left Navigation Rail + Multi-Frame Command Wall */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Compact Icon/Label Engineering Navigation Rail */}
        <nav className="w-14 lg:w-52 shrink-0 bg-[#0A0E17] border-r border-[#1E2736] flex flex-col overflow-y-auto py-2 px-1.5 lg:px-2">
          <div className="hidden lg:block px-2 pb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#5B6A82]">
            Telemetry Feeds
          </div>
          <div className="space-y-0.5 flex-1">
            {MODULES.map((m) => {
              const Icon = MODULE_ICONS[m.id];
              const isActive = activeNavId === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleNavClick(m.id)}
                  className={`w-full flex items-center gap-2.5 px-2 lg:px-2.5 py-2 rounded-md text-left transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-[#172033] border-[#2C3C57] text-white'
                      : 'border-transparent text-[#8B9BB4] hover:text-white hover:bg-[#111827]'
                  }`}
                  title={`${m.code} — ${m.label}`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E10600]' : 'text-[#64748B]'}`}
                  />
                  <div className="hidden lg:block min-w-0 leading-tight">
                    <div className="text-[12px] font-medium truncate">{m.label}</div>
                    <div className="font-mono-num text-[9px] text-[#5B6A82]">{m.code}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="hidden lg:block mt-2 p-2.5 rounded-md bg-[#0E1420] border border-[#1E2736] text-[10px] text-[#7D8DA6] leading-relaxed">
            <div className="font-mono-num text-[#00E676] font-semibold mb-0.5">
              ● CACHED DATA
            </div>
            Click frame titles to swap feeds independently in Dual / Quad mode.
          </div>
        </nav>

        {/* Main Multi-Frame Workspace */}
        <main className="flex-1 min-w-0 min-h-0 p-2.5 pitwall-canvas overflow-hidden">
          {layout === 'single' && (
            <div className="h-full">
              <MonitorFrame
                slotLabel="MON-01"
                moduleId={primaryModule}
                onChangeModule={setPrimaryModule}
                accentColor={MODULE_ACCENTS[primaryModule]}
              >
                {renderModule(primaryModule)}
              </MonitorFrame>
            </div>
          )}

          {layout === 'broadcast' && (
            <div className="h-full grid grid-cols-1 xl:grid-cols-[248px_1fr] gap-2.5 min-h-0">
              <div className="hidden xl:block h-full min-h-0">
                <TimingTowerRail
                  drivers={overview?.drivers ?? []}
                  selectedDriver={selectedDriver}
                  onSelectDriver={handleDriverSelect}
                />
              </div>
              <div className="h-full min-h-0">
                <MonitorFrame
                  slotLabel="MAIN-01"
                  moduleId={primaryModule}
                  onChangeModule={setPrimaryModule}
                  accentColor={MODULE_ACCENTS[primaryModule]}
                >
                  {renderModule(primaryModule)}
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
                      {renderModule(modId)}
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
                    {renderModule(dualModules[maximizedSlot])}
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
                      {renderModule(modId)}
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
                    {renderModule(quadModules[maximizedSlot])}
                  </MonitorFrame>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* BOTTOM TELEMETRY TICKER DOCK */}
      <footer className="h-7 shrink-0 bg-[#080B12] border-t border-[#1E2736] flex items-center overflow-hidden">
        <div className="px-2.5 h-full flex items-center bg-[#E10600] text-white font-display font-bold text-[10px] tracking-[0.14em] shrink-0">
          LIVE FEED
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="ticker-track font-mono-num text-[10.5px] text-[#94A3B8]">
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
