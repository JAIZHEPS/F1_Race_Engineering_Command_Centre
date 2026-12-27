import type { ModuleId } from './types';

export interface ModuleMeta {
  id: ModuleId;
  code: string;
  label: string;
  shortLabel: string;
  category: 'Command' | 'Telemetry' | 'Timing' | 'Strategy' | 'System';
  subtitle: string;
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'overview',
    code: 'CMD-01',
    label: 'Command Overview',
    shortLabel: 'Overview',
    category: 'Command',
    subtitle: 'Race summary, KPI telemetry, pace spread & compound mix',
  },
  {
    id: 'drivers',
    code: 'TIM-02',
    label: 'Driver Performance',
    shortLabel: 'Drivers',
    category: 'Timing',
    subtitle: 'Full-field lap rankings, team filtering & pace consistency',
  },
  {
    id: 'speed',
    code: 'TEL-03',
    label: 'Speed Telemetry',
    shortLabel: 'Speed',
    category: 'Telemetry',
    subtitle: 'VER #1 speed trace, aggregation controls, RPM correlation',
  },
  {
    id: 'throttle_brake',
    code: 'TEL-04',
    label: 'Throttle & Brake',
    shortLabel: 'Thr / Brk',
    category: 'Telemetry',
    subtitle: 'Accelerator input & recorded binary brake switch trace',
  },
  {
    id: 'gears',
    code: 'TEL-05',
    label: 'Gearbox Analysis',
    shortLabel: 'Gears',
    category: 'Telemetry',
    subtitle: 'Gears 1–8 distribution, speed envelope & neutral separation',
  },
  {
    id: 'drs',
    code: 'TEL-06',
    label: 'DRS State Monitor',
    shortLabel: 'DRS',
    category: 'Telemetry',
    subtitle: 'Confirmed ON, OFF, Eligible & Unknown code breakdown',
  },
  {
    id: 'laps',
    code: 'TIM-07',
    label: 'Lap Time Analysis',
    shortLabel: 'Lap Times',
    category: 'Timing',
    subtitle: 'Paginated pace chart, lap trend & 161.860s outlier control',
  },
  {
    id: 'sectors',
    code: 'TIM-08',
    label: 'Sector Splits',
    shortLabel: 'Sectors',
    category: 'Timing',
    subtitle: 'Sector 1 / 2 / 3 leaders, deltas & stacked totals',
  },
  {
    id: 'tires',
    code: 'STR-09',
    label: 'Tire Performance',
    shortLabel: 'Tires',
    category: 'Strategy',
    subtitle: 'Descriptive HARD vs SOFT pace, stint averages & lap curves',
  },
  {
    id: 'strategy',
    code: 'STR-10',
    label: 'Race Strategy Wall',
    shortLabel: 'Strategy',
    category: 'Strategy',
    subtitle: 'Full-field tire stint timeline & compound sequences',
  },
  {
    id: 'compare',
    code: 'CMP-11',
    label: 'Driver Comparison',
    shortLabel: 'Compare',
    category: 'Timing',
    subtitle: 'Multi-driver overlay: laps, sectors, tires & speed traps',
  },
  {
    id: 'about',
    code: 'SYS-12',
    label: 'System & Data Notes',
    shortLabel: 'About',
    category: 'System',
    subtitle: 'OpenF1 provenance, architecture, caveats & methodology',
  },
];

export const MODULE_MAP: Record<ModuleId, ModuleMeta> = Object.fromEntries(
  MODULES.map((m) => [m.id, m]),
) as Record<ModuleId, ModuleMeta>;

export const TOOLTIP_STYLE = {
  backgroundColor: '#0A0A0A',
  border: '1px solid #333333',
  borderRadius: '4px',
  fontSize: '12px',
  color: '#FFFFFF',
  fontFamily: '"JetBrains Mono", monospace',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.75)',
};
