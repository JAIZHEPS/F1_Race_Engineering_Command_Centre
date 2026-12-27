interface KpiTileProps {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  valueColor?: string;
}

export function KpiTile({
  label,
  value,
  sub,
  accent = '#E10600',
  valueColor = '#FFFFFF',
}: KpiTileProps) {
  return (
    <div className="bg-[#0B0B0B] border-t-2 border-b border-l border-r border-[#242424] px-4 py-3.5 overflow-hidden" style={{ borderTopColor: accent }}>
      <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#8C8C8C] truncate">
        {label}
      </div>
      <div
        className="font-display text-[25px] font-black leading-tight mt-1 tracking-tight truncate"
        style={{ color: valueColor }}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[12px] text-[#A8A8A8] mt-1 truncate" title={sub}>
          {sub}
        </div>
      )}
    </div>
  );
}

export function NoteBanner({
  children,
  tone = 'info',
}: {
  children: React.ReactNode;
  tone?: 'info' | 'warn';
}) {
  const styles =
    tone === 'warn'
      ? 'border-[#FFD12E] bg-[#121006] text-[#EAD695]'
      : 'border-[#E10600] bg-[#120707] text-[#D9D9D9]';

  return (
    <div className={`border-l-4 px-4 py-2.5 text-[12.5px] leading-relaxed ${styles}`}>
      {children}
    </div>
  );
}
