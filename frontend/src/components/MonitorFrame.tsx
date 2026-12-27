import { Maximize2, Minimize2, ChevronDown } from 'lucide-react';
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
}: MonitorFrameProps) {
  const meta = MODULE_MAP[moduleId];

  return (
    <section className="pitwall-frame flex flex-col rounded-lg overflow-hidden h-full min-h-0">
      {/* Hardware Monitor Title Bar */}
      <header className="flex items-center justify-between gap-2 px-3 py-2 bg-[#0B1019] border-b border-[#1E2736] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-1 h-4 rounded-sm shrink-0"
            style={{ backgroundColor: accentColor }}
          />
          <span className="font-mono-num text-[10px] font-semibold tracking-wider text-[#64748B] bg-[#141B29] border border-[#222E42] px-1.5 py-0.5 rounded shrink-0">
            {slotLabel}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] pulse-dot shrink-0" />

          {onChangeModule ? (
            <div className="relative flex items-center min-w-0">
              <select
                value={moduleId}
                onChange={(e) => onChangeModule(e.target.value as ModuleId)}
                className="appearance-none bg-transparent text-[#F1F5F9] font-display text-[13px] font-semibold tracking-wide pr-5 pl-0.5 py-0.5 cursor-pointer hover:text-white focus:outline-none truncate"
                title="Switch monitor feed"
              >
                {MODULES.map((m) => (
                  <option key={m.id} value={m.id} className="bg-[#0D131F] text-[#F1F5F9]">
                    {m.code} · {m.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] pointer-events-none -ml-4 shrink-0" />
            </div>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display text-[13px] font-semibold tracking-wide text-[#F1F5F9] truncate">
                {meta.label}
              </span>
              <span className="hidden md:inline font-mono-num text-[10px] text-[#5B6A82] truncate">
                {meta.code}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!compact && (
            <span className="hidden xl:inline text-[11px] text-[#64748B] truncate max-w-[260px]">
              {meta.subtitle}
            </span>
          )}
          {onToggleMaximize && (
            <button
              onClick={onToggleMaximize}
              className="p-1 rounded text-[#8B9BB4] hover:text-white hover:bg-[#1B2538] transition-colors cursor-pointer"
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

      {/* Scrollable Monitor Body */}
      <div className={`flex-1 min-h-0 overflow-y-auto ${compact ? 'p-3' : 'p-4'}`}>
        {children}
      </div>
    </section>
  );
}
