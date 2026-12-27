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
    <div
      className="f1-corner-card px-4 py-3 overflow-hidden"
      style={{ ['--card-accent' as string]: accent }}
    >
      <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#9A9AB2] truncate">
        {label}
      </div>
      <div
        className="font-display text-[24px] font-black leading-tight mt-1 tracking-tight truncate"
        style={{ color: valueColor }}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[11.5px] font-semibold text-[#B6B6C9] mt-0.5 truncate" title={sub}>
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
      ? 'border-[#FFD12E] bg-[#FFD12E]/[0.08] text-[#F5E199]'
      : 'border-[#00D4FF] bg-[#00D4FF]/[0.07] text-[#C8E8F4]';

  return (
    <div className={`border-l-4 rounded-r-md px-3.5 py-2.5 text-[12.5px] leading-relaxed ${styles}`}>
      {children}
    </div>
  );
}
