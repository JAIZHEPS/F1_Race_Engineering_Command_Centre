export type ModuleId =
  | 'overview'
  | 'drivers'
  | 'speed'
  | 'throttle_brake'
  | 'gears'
  | 'drs'
  | 'laps'
  | 'sectors'
  | 'tires'
  | 'strategy'
  | 'compare'
  | 'about';

export type LayoutMode = 'single' | 'dual' | 'quad' | 'broadcast';

export interface OverviewDriver {
  pos: number;
  driver_number: number;
  driver_code: string;
  driver_name: string;
  team: string;
  team_color: string;
  fastest_lap: number;
  fastest_fmt: string;
  average_lap: number;
  average_fmt: string;
  slowest_lap: number;
  total_laps: number;
  gap_to_leader: number;
  is_fastest_lap: boolean;
}

export interface CompoundSummary {
  compound: string;
  color: string;
  average_lap_time: number;
  fastest_lap: number;
  slowest_lap: number;
  total_laps: number;
  drivers: number;
}

export interface OverviewResponse {
  event: {
    event_name: string;
    circuit: string;
    location: string;
    session: string;
    session_key: number;
    meeting_key: number;
    date: string;
    race_laps: number;
    telemetry_driver_number: number;
    telemetry_driver_code: string;
    telemetry_driver_name: string;
    data_source: string;
  };
  kpis: {
    total_drivers: number;
    total_laps: number;
    valid_laps: number;
    telemetry_records: number;
    total_stints: number;
    fastest_lap: number;
    fastest_lap_fmt: string;
    fastest_driver_code: string;
    fastest_driver_name: string;
    fastest_driver_number: number;
    fastest_lap_number: number;
    max_speed_ver: number;
    compounds: string[];
  };
  drivers: OverviewDriver[];
  compounds: CompoundSummary[];
  ticker: string[];
}

export interface DriverRow {
  pos: number;
  driver_number: number;
  driver_code: string;
  driver_name: string;
  team: string;
  team_color: string;
  fastest_lap: number;
  fastest_fmt: string;
  average_lap: number;
  average_fmt: string;
  slowest_lap: number;
  total_laps: number;
  gap_avg: number;
  gap_fast: number;
  is_purple_lap: boolean;
  compounds: string[];
  s1: number | null;
  s2: number | null;
  s3: number | null;
  st_max: number | null;
  st_mean: number | null;
}

export interface DriversResponse {
  drivers: DriverRow[];
  teams: string[];
}

export interface TelemetryPoint {
  ts: string;
  iso: string;
  speed_mean: number;
  speed_max: number;
  rpm_mean: number;
  throttle_mean: number;
  brake_mean: number;
  gear_mean: number;
}

export interface TelemetryResponse {
  driver: { number: number; code: string; name: string };
  scope: string;
  resample: string;
  kpis: {
    total_samples: number;
    max_speed: number;
    avg_speed: number;
    min_speed: number;
    peak_time_utc: string;
    peak_gear: number;
    max_rpm: number;
    avg_rpm: number;
    avg_throttle: number;
    full_throttle_samples: number;
    full_throttle_pct: number;
    brake_active_samples: number;
    braking_freq_pct: number;
    brake_unique_values: number[];
    start_utc: string;
    end_utc: string;
  };
  timeline: TelemetryPoint[];
  speed_histogram: { bin: string; mid: number; count: number }[];
  speed_vs_rpm: { rpm: number; speed: number }[];
  throttle_bands: { band: string; count: number }[];
}

export interface GearsResponse {
  kpis: {
    max_gear: number;
    most_recorded_gear: number;
    most_recorded_samples: number;
    most_recorded_pct: number;
    zero_gear_samples: number;
    zero_gear_pct: number;
    numbered_samples: number;
    total_samples: number;
  };
  gears: {
    gear: number;
    label: string;
    samples: number;
    share_pct: number;
    avg_speed: number;
    max_speed: number;
    avg_rpm: number;
  }[];
  timeline: { ts: string; gear: number }[];
}

export interface DrsResponse {
  total_samples: number;
  categories: {
    category: string;
    short: string;
    codes_note: string;
    samples: number;
    pct: number;
    color: string;
  }[];
  raw_codes: {
    code: number;
    label: string;
    category: string;
    color: string;
    samples: number;
    pct: number;
    avg_speed: number;
  }[];
  events: {
    ts: string;
    minute_idx: number;
    speed: number;
    code: number;
    gear: number;
    throttle: number;
    category: string;
    color: string;
  }[];
}

export interface LapsResponse {
  exclude_outliers: boolean;
  outlier_threshold: number;
  kpis: {
    fastest_lap: number;
    fastest_fmt: string;
    fastest_driver: string;
    fastest_lap_num: number;
    average_lap: number;
    median_lap: number;
    slowest_lap: number;
    slowest_driver: string;
    slowest_lap_num: number;
    valid_laps: number;
    outlier_count: number;
  };
  drivers: {
    rank: number;
    driver_number: number;
    driver_code: string;
    driver_name: string;
    team: string;
    team_color: string;
    fastest_lap: number;
    average_lap: number;
    slowest_lap: number;
    total_laps: number;
    gap_avg: number;
    gap_fast: number;
  }[];
  trend: { lap: number; mean: number; median: number; min: number }[];
  outliers: {
    driver_number: number;
    driver_code: string;
    driver_name: string;
    lap_number: number;
    lap_duration: number;
    s1: number;
    s2: number;
    s3: number;
  }[];
}

export interface SectorsResponse {
  bests: Record<'s1' | 's2' | 's3', {
    driver_code: string;
    driver_name: string;
    driver_number: number;
    team: string;
    team_color: string;
    time: number;
  }>;
  composite_best: number;
  drivers: {
    rank: number;
    driver_number: number;
    driver_code: string;
    driver_name: string;
    team: string;
    team_color: string;
    s1: number;
    s2: number;
    s3: number;
    s1_delta: number;
    s2_delta: number;
    s3_delta: number;
    total: number;
  }[];
}

export interface TiresResponse {
  exclude_outlier: boolean;
  compounds: CompoundSummary[];
  driver_comparison: {
    driver_number: number;
    driver_code: string;
    driver_name: string;
    team: string;
    team_color: string;
    HARD: number | null;
    SOFT: number | null;
    soft_minus_hard: number | null;
  }[];
  progression: { lap: number; HARD: number | null; SOFT: number | null }[];
  stints: {
    driver_number: number;
    driver_code: string;
    driver_name: string;
    team: string;
    stint_number: number;
    compound: string;
    color: string;
    average_lap_time: number;
    fastest_lap: number;
    slowest_lap: number;
    total_laps: number;
  }[];
}

export interface StrategyResponse {
  source: string;
  max_lap: number;
  total_stints: number;
  total_transitions: number;
  pit_out_flags: number;
  avg_stint_length: number;
  min_stint_length: number;
  max_stint_length: number;
  drivers: {
    driver_number: number;
    driver_code: string;
    driver_name: string;
    team: string;
    team_color: string;
    pace_order: number;
    stint_count: number;
    transitions: number;
    sequence: string;
    stop_laps: number[];
    total_laps: number;
    stints: {
      stint_number: number;
      compound: string;
      color: string;
      lap_start: number;
      lap_end: number;
      length: number;
      tyre_age_at_start: number | null;
    }[];
  }[];
  patterns: { sequence: string; drivers: number }[];
  length_stats: {
    compound: string;
    color: string;
    min: number;
    q1: number;
    median: number;
    mean: number;
    q3: number;
    max: number;
    count: number;
  }[];
}

export interface CompareResponse {
  summary: {
    driver_number: number;
    driver_code: string;
    driver_name: string;
    team: string;
    team_color: string;
    average_lap: number;
    fastest_lap: number;
    slowest_lap: number;
    total_laps: number;
    gap_to_best: number;
    s1: number | null;
    s2: number | null;
    s3: number | null;
    HARD: number | null;
    SOFT: number | null;
    i1_mean: number | null;
    i2_mean: number | null;
    st_mean: number | null;
    st_max: number | null;
  }[];
  traces: Record<string, number | null>[];
  clip_outliers: boolean;
  ver_telemetry: {
    total_samples: number;
    moving_samples: number;
    max_speed: number;
    avg_moving_speed: number;
    max_rpm: number;
  } | null;
}
