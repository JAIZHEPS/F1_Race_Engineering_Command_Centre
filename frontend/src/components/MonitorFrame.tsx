import { ChevronDown, Maximize2, Minimize2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { MODULES, MODULE_MAP } from '../modules';
import type { ModuleId } from '../types';

// Background photos assigned to monitor frames (4 remaining: drs, tires, compare, about)
const FRAME_BACKGROUNDS: Partial<Record<ModuleId, { src: string; pos?: string }>> = {
  drivers: { src: '/frame-leclerc-win.jpg', pos: 'center 28%' },
  speed: { src: '/frame-race-pack.jpg', pos: 'center 55%' },
  throttle_brake: { src: '/frame-verstappen.jpg', pos: 'center 22%' },
  gears: { src: '/frame-cockpit-entry.png', pos: 'center 35%' },
  laps: { src: '/frame-grid-start.jpg', pos: 'center 60%' },
  sectors: { src: '/frame-circuit-tower.png', pos: 'center 42%' },
  strategy: { src: '/frame-celebration.jpg', pos: 'center 25%' },
};

interface MonitorFrameProps {
  slotLabel: string;
  moduleId: ModuleId;
  onChangeModule?: (next: ModuleId) => void;
  isMaximized?: boolean;
  onToggleMaximize?: () => void;
  accentColor?: string;
  children: ReactNode;
  compact?: boolean;
  hideHeader?: boolean;
}

export function MonitorFrame({
  slotLabel,
  moduleId,
  onChangeModule,
  isMaximized,
  onToggleMaximize,
  accentColor = '#E10600',
  children,
  compact = false,
  hideHeader = false,
}: MonitorFrameProps) {
  const meta = MODULE_MAP[moduleId];
  const bg = !hideHeader ? FRAME_BACKGROUNDS[moduleId] : undefined;

  return (
    <section className="pitwall-frame relative flex flex-col overflow-hidden h-full min-h-0">
      {!hideHeader && (
        <header className="relative z-10 flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#080808] border-b border-[#242424] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-1.5 h-5 shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <span className="font-mono-num text-[10px] font-bold tracking-wider text-[#A8A8A8] bg-[#161616] border border-[#2E2E2E] px-1.5 py-0.5 shrink-0">
              {slotLabel}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] pulse-dot shrink-0" />

            {onChangeModule ? (
              <div className="relative flex items-center min-w-0">
                <select
                  value={moduleId}
                  onChange={(e) => onChangeModule(e.target.value as ModuleId)}
                  className="appearance-none bg-transparent text-white font-display text-[14px] font-extrabold uppercase tracking-wide pr-6 pl-0.5 py-0.5 cursor-pointer hover:text-[#E10600] focus:outline-none truncate"
                  title="Switch monitor feed"
                >
                  {MODULES.map((m) => (
                    <option key={m.id} value={m.id} className="bg-black text-white normal-case">
                      {m.code} · {m.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A8A8A8] pointer-events-none -ml-5 shrink-0" />
              </div>
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display text-[14px] font-extrabold uppercase tracking-wide text-white truncate">
                  {meta.label}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!compact && (
              <span className="hidden xl:inline text-[12px] text-[#8C8C8C] truncate max-w-[300px]">
                {meta.subtitle}
              </span>
            )}
            {onToggleMaximize && (
              <button
                onClick={onToggleMaximize}
                className="p-1.5 text-[#A8A8A8] hover:text-white hover:bg-[#1F1F1F] transition-colors cursor-pointer"
                title={isMaximized ? 'Restore multi-frame layout' : 'Maximize frame'}
              >
                {isMaximized ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </header>
      )}

      {/* Subtle optional pitch-black-scrimmed background photo for assigned frames */}
      {bg && (
        <div className="pointer-events-none absolute inset-0 top-10 z-0 overflow-hidden">
          <img
            src={bg.src}
            alt=""
            className="w-full h-full object-cover opacity-[0.18]"
            style={{ objectPosition: bg.pos ?? 'center' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/75 to-black/92" />
        </div>
      )}

      <div
        className={`relative z-10 flex-1 min-h-0 overflow-y-auto ${
          hideHeader ? 'p-0' : compact ? 'p-3' : 'p-4'
        }`}
      >
        {children}
      </div>
    </section>
  );
}
