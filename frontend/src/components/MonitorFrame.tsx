import { ChevronDown, Maximize2, Minimize2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { MODULES, MODULE_MAP } from '../modules';
import type { ModuleId } from '../types';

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

  return (
    <section className="pitwall-frame flex flex-col rounded-lg overflow-hidden h-full min-h-0">
      {!hideHeader && (
        <header className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#12121A] border-b border-[#2B2B3C] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-1.5 h-5 rounded-sm shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <span className="font-mono-num text-[10px] font-bold tracking-wider text-[#B6B6C9] bg-[#222232] border border-[#38384D] px-1.5 py-0.5 rounded shrink-0">
              {slotLabel}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] pulse-dot shrink-0" />

            {onChangeModule ? (
              <div className="relative flex items-center min-w-0">
                <select
                  value={moduleId}
                  onChange={(e) => onChangeModule(e.target.value as ModuleId)}
                  className="appearance-none bg-transparent text-white font-display text-[14px] font-extrabold uppercase tracking-wide pr-6 pl-0.5 py-0.5 cursor-pointer hover:text-[#FF5A55] focus:outline-none truncate"
                  title="Switch monitor feed"
                >
                  {MODULES.map((m) => (
                    <option key={m.id} value={m.id} className="bg-[#15151E] text-white normal-case">
                      {m.code} · {m.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#B6B6C9] pointer-events-none -ml-5 shrink-0" />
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
              <span className="hidden xl:inline text-[12px] text-[#9A9AB2] truncate max-w-[300px]">
                {meta.subtitle}
              </span>
            )}
            {onToggleMaximize && (
              <button
                onClick={onToggleMaximize}
                className="p-1.5 rounded text-[#B6B6C9] hover:text-white hover:bg-[#2A2A3D] transition-colors cursor-pointer"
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

      <div className={`flex-1 min-h-0 overflow-y-auto ${hideHeader ? 'p-0' : compact ? 'p-3' : 'p-4'}`}>
        {children}
      </div>
    </section>
  );
}
