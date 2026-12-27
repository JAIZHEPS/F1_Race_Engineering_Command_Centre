import type { OverviewDriver } from '../types';

interface TimingTowerRailProps {
  drivers: OverviewDriver[];
  selectedDriver: number | null;
  onSelectDriver: (num: number) => void;
}

export function TimingTowerRail({
  drivers,
  selectedDriver,
  onSelectDriver,
}: TimingTowerRailProps) {
  return (
    <aside className="pitwall-frame flex flex-col rounded-lg overflow-hidden h-full min-h-0">
      <div className="flex items-center justify-between px-3 py-2 bg-[#0B1019] border-b border-[#1E2736] shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 bg-[#E10600] rounded-sm" />
          <span className="font-display text-[12px] font-bold tracking-wider uppercase text-[#F1F5F9]">
            Timing Tower
          </span>
        </div>
        <span className="font-mono-num text-[10px] text-[#64748B]">AVG PACE</span>
      </div>

      <div className="grid grid-cols-[24px_38px_1fr_62px] px-2.5 py-1.5 text-[9.5px] font-semibold uppercase tracking-wider text-[#5B6A82] border-b border-[#1A2231] bg-[#090D15] shrink-0">
        <span>P</span>
        <span>DRV</span>
        <span>AVG</span>
        <span className="text-right">GAP</span>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#151D2B]">
        {drivers.map((d) => {
          const isSelected = selectedDriver === d.driver_number;
          return (
            <button
              key={d.driver_number}
              onClick={() => onSelectDriver(d.driver_number)}
              className={`w-full grid grid-cols-[24px_38px_1fr_62px] items-center px-2.5 py-[6px] text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#1B263B]'
                  : 'hover:bg-[#121927]'
              }`}
              title={`${d.driver_name} (${d.team}) · Best: ${d.fastest_fmt}`}
            >
              <span className="font-mono-num text-[11px] font-bold text-[#94A3B8]">
                {d.pos}
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-[3px] h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: d.team_color }}
                />
                <span
                  className={`font-display text-[11px] font-bold ${
                    d.is_fastest_lap ? 'text-[#C084FC]' : 'text-[#F1F5F9]'
                  }`}
                >
                  {d.driver_code}
                </span>
              </span>
              <span className="font-mono-num text-[10.5px] text-[#CBD5E1]">
                {d.average_fmt}
              </span>
              <span
                className={`font-mono-num text-[10.5px] text-right ${
                  d.pos === 1
                    ? 'text-[#00E676] font-semibold'
                    : d.is_fastest_lap
                      ? 'text-[#C084FC]'
                      : 'text-[#8B9BB4]'
                }`}
              >
                {d.pos === 1 ? 'LDR' : `+${d.gap_to_leader.toFixed(2)}s`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="px-2.5 py-1.5 border-t border-[#1E2736] bg-[#090D15] text-[9.5px] text-[#64748B] flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#A855F7]" /> Fastest Lap
        </span>
        <span className="font-mono-num">20 CARS</span>
      </div>
    </aside>
  );
}
