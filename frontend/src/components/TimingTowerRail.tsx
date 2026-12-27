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
      <div className="flex items-center justify-between px-3 py-2.5 bg-[#E10600] text-white shrink-0">
        <span className="font-display text-[13px] font-black uppercase tracking-wider">
          Timing Tower
        </span>
        <span className="font-mono-num text-[10px] font-bold bg-black/25 px-1.5 py-0.5 rounded">
          AVG PACE
        </span>
      </div>

      <div className="grid grid-cols-[26px_42px_1fr_62px] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9A9AB2] border-b border-[#2E2E40] bg-[#12121A] shrink-0">
        <span>POS</span>
        <span>DRV</span>
        <span>AVG</span>
        <span className="text-right">GAP</span>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#232333]">
        {drivers.map((d) => {
          const isSelected = selectedDriver === d.driver_number;
          return (
            <button
              key={d.driver_number}
              onClick={() => onSelectDriver(d.driver_number)}
              className={`w-full grid grid-cols-[26px_42px_1fr_62px] items-center px-2.5 py-[6px] text-left transition-colors cursor-pointer ${
                isSelected ? 'bg-[#2C2C42]' : 'hover:bg-[#222232]'
              }`}
              title={`${d.driver_name} (${d.team}) · Best: ${d.fastest_fmt}`}
            >
              <span className="font-display text-[12px] font-black text-white">
                {d.pos}
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-[3px] h-4 rounded-full shrink-0"
                  style={{ backgroundColor: d.team_color }}
                />
                <span
                  className={`font-display text-[12px] font-extrabold ${
                    d.is_fastest_lap ? 'text-[#C875FF]' : 'text-white'
                  }`}
                >
                  {d.driver_code}
                </span>
              </span>
              <span className="font-mono-num text-[10.5px] text-[#D4D4E4]">
                {d.average_fmt}
              </span>
              <span
                className={`font-mono-num text-[10.5px] text-right font-semibold ${
                  d.pos === 1
                    ? 'text-[#00E676]'
                    : d.is_fastest_lap
                      ? 'text-[#C875FF]'
                      : 'text-[#B6B6C9]'
                }`}
              >
                {d.pos === 1 ? 'LDR' : `+${d.gap_to_leader.toFixed(2)}s`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="px-3 py-1.5 border-t border-[#2E2E40] bg-[#12121A] text-[10px] font-semibold text-[#9A9AB2] flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#B138FF]" /> Fastest Lap
        </span>
        <span className="font-mono-num">20 CARS</span>
      </div>
    </aside>
  );
}
