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
  valueColor = '#F1F5F9',
}: KpiTileProps) {
  return (
    <div className="relative bg-[#0B101A] border border-[#1E2736] rounded-md px-3.5 py-2.5 overflow-hidden">
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ backgroundColor: accent }}
      />
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6D7E98] truncate">
        {label}
      </div>
      <div
        className="font-mono-num text-[19px] font-bold leading-tight mt-1 tracking-tight truncate"
        style={{ color: valueColor }}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[10px] text-[#7D8DA6] mt-0.5 truncate" title={sub}>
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
      ? 'border-[#FFB703]/60 bg-[#FFB703]/[0.06] text-[#E2CE9A]'
      : 'border-[#00D4FF]/45 bg-[#00D4FF]/[0.05] text-[#B8CEDB]';

  return (
    <div className={`border-l-2 rounded-r px-3 py-2 text-[11.5px] leading-relaxed ${styles}`}>
      {children}
    </div>
  );
}
