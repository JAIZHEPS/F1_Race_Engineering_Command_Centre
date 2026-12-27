"""Cached CSV loaders with pathlib, schema checks, and graceful error handling."""

from pathlib import Path
from typing import Iterable, Optional

import pandas as pd
import streamlit as st

from dashboards.config import (
    DRIVER_CODES,
    DRIVER_NAMES,
    DRIVER_TEAMS,
    DRS_CATEGORY_MAP,
    PROCESSED_DIR,
    RAW_DIR,
)


def _read_csv_safe(
    path: Path,
    required_cols: Optional[Iterable[str]] = None,
) -> Optional[pd.DataFrame]:
    """Read a CSV safely and return None if missing, unreadable, or missing required columns."""
    if not path.exists():
        return None
    try:
        df = pd.read_csv(path)
    except Exception:
        return None
    if required_cols:
        missing = [c for c in required_cols if c not in df.columns]
        if missing:
            return None
    return df


def enrich_driver_columns(df: Optional[pd.DataFrame]) -> Optional[pd.DataFrame]:
    """Attach driver_code, driver_name, team, and driver_label columns when driver_number exists."""
    if df is None or "driver_number" not in df.columns:
        return df
    out = df.copy()
    nums = pd.to_numeric(out["driver_number"], errors="coerce")
    out["driver_number"] = nums.astype("Int64")
    out["driver_code"] = (
        nums.map(DRIVER_CODES)
        .fillna(out["driver_number"].astype(str))
    )
    out["driver_name"] = (
        nums.map(DRIVER_NAMES)
        .fillna("Driver #" + out["driver_number"].astype(str))
    )
    out["team"] = nums.map(DRIVER_TEAMS).fillna("Unknown")
    out["driver_label"] = out["driver_code"] + " (#" + out["driver_number"].astype(str) + ")"
    return out


def _coerce_bool_series(series: pd.Series) -> pd.Series:
    """Robustly coerce CSV boolean strings to Python booleans."""
    if series.dtype == bool:
        return series
    return series.astype(str).str.strip().str.lower().isin({"true", "1", "yes"})


@st.cache_data(show_spinner=False)
def load_laps() -> Optional[pd.DataFrame]:
    """Load cleaned 2024 Bahrain GP lap records."""
    path = PROCESSED_DIR / "bahrain_2024_laps_cleaned.csv"
    df = _read_csv_safe(
        path,
        required_cols=["driver_number", "lap_number", "lap_duration", "is_pit_out_lap"],
    )
    if df is None:
        return None
    df = enrich_driver_columns(df)
    df["lap_duration"] = pd.to_numeric(df["lap_duration"], errors="coerce")
    df["lap_number"] = pd.to_numeric(df["lap_number"], errors="coerce")
    for sec in ("duration_sector_1", "duration_sector_2", "duration_sector_3"):
        if sec in df.columns:
            df[sec] = pd.to_numeric(df[sec], errors="coerce")
    for spd in ("i1_speed", "i2_speed", "st_speed"):
        if spd in df.columns:
            df[spd] = pd.to_numeric(df[spd], errors="coerce")
    df["is_pit_out_lap"] = _coerce_bool_series(df["is_pit_out_lap"])
    if "date_start" in df.columns:
        df["date_start"] = pd.to_datetime(df["date_start"], format="mixed", utc=True, errors="coerce")
    return df


@st.cache_data(show_spinner=False)
def load_valid_laps() -> Optional[pd.DataFrame]:
    """Return valid non-pit-out laps using the project's existing filter criteria."""
    laps = load_laps()
    if laps is None:
        return None
    valid = laps[
        laps["lap_duration"].notna()
        & (laps["lap_duration"] > 0)
        & (~laps["is_pit_out_lap"])
    ].copy()
    return valid


@st.cache_data(show_spinner=False)
def load_driver_lap_performance() -> Optional[pd.DataFrame]:
    """Load precomputed driver-wise lap performance summary."""
    path = PROCESSED_DIR / "driver_lap_performance.csv"
    df = _read_csv_safe(
        path,
        required_cols=["driver_number", "fastest_lap", "average_lap", "total_laps"],
    )
    if df is None:
        # Fallback to driver_performance.csv if present
        df = _read_csv_safe(
            PROCESSED_DIR / "driver_performance.csv",
            required_cols=["driver_number", "fastest_lap", "average_lap", "total_laps"],
        )
    if df is None:
        return None
    return enrich_driver_columns(df)


@st.cache_data(show_spinner=False)
def load_driver_performance() -> Optional[pd.DataFrame]:
    """Load precomputed driver_performance.csv."""
    path = PROCESSED_DIR / "driver_performance.csv"
    df = _read_csv_safe(
        path,
        required_cols=["driver_number", "fastest_lap", "average_lap", "total_laps"],
    )
    return enrich_driver_columns(df) if df is not None else None


@st.cache_data(show_spinner=False)
def load_driver_sector_performance() -> Optional[pd.DataFrame]:
    """Load precomputed driver-wise average sector times."""
    path = PROCESSED_DIR / "driver_sector_performance.csv"
    df = _read_csv_safe(
        path,
        required_cols=[
            "driver_number",
            "duration_sector_1",
            "duration_sector_2",
            "duration_sector_3",
        ],
    )
    return enrich_driver_columns(df) if df is not None else None


@st.cache_data(show_spinner=False)
def load_telemetry() -> Optional[pd.DataFrame]:
    """Load Verstappen's cleaned 2024 Bahrain GP telemetry."""
    path = PROCESSED_DIR / "verstappen_2024_bahrain_telemetry_cleaned.csv"
    df = _read_csv_safe(
        path,
        required_cols=["date", "speed", "throttle", "brake", "rpm", "n_gear", "drs"],
    )
    if df is None:
        return None
    df = df.copy()
    df["date"] = pd.to_datetime(df["date"], format="mixed", utc=True, errors="coerce")
    df = df.dropna(subset=["date"]).sort_values("date").reset_index(drop=True)
    for col in ("speed", "throttle", "brake", "rpm", "n_gear", "drs"):
        df[col] = pd.to_numeric(df[col], errors="coerce")
    df["drs_category"] = (
        df["drs"]
        .map(DRS_CATEGORY_MAP)
        .fillna("Unknown / Indeterminate")
    )
    return df


@st.cache_data(show_spinner=False)
def load_tire_lap_performance() -> Optional[pd.DataFrame]:
    """Load matched lap-to-tire records."""
    path = PROCESSED_DIR / "tire_lap_performance.csv"
    df = _read_csv_safe(
        path,
        required_cols=[
            "driver_number",
            "lap_number",
            "lap_duration",
            "compound",
            "stint_number",
        ],
    )
    if df is None:
        return None
    df = enrich_driver_columns(df)
    df["lap_duration"] = pd.to_numeric(df["lap_duration"], errors="coerce")
    df["lap_number"] = pd.to_numeric(df["lap_number"], errors="coerce")
    for c in ("stint_number", "lap_start", "lap_end", "tyre_age_at_start"):
        if c in df.columns:
            df[c] = pd.to_numeric(df[c], errors="coerce")
    if "is_pit_out_lap" in df.columns:
        df["is_pit_out_lap"] = _coerce_bool_series(df["is_pit_out_lap"])
    return df


@st.cache_data(show_spinner=False)
def load_tire_compound_performance() -> Optional[pd.DataFrame]:
    """Load compound-level summary table."""
    path = PROCESSED_DIR / "tire_compound_performance.csv"
    return _read_csv_safe(
        path,
        required_cols=["compound", "average_lap_time", "fastest_lap", "slowest_lap", "total_laps"],
    )


@st.cache_data(show_spinner=False)
def load_driver_tire_performance() -> Optional[pd.DataFrame]:
    """Load driver-wise HARD vs SOFT average lap time comparison."""
    path = PROCESSED_DIR / "driver_tire_performance.csv"
    df = _read_csv_safe(path, required_cols=["driver_number"])
    return enrich_driver_columns(df) if df is not None else None


@st.cache_data(show_spinner=False)
def load_tire_stint_performance() -> Optional[pd.DataFrame]:
    """Load stint-wise tire performance summary."""
    path = PROCESSED_DIR / "tire_stint_performance.csv"
    df = _read_csv_safe(
        path,
        required_cols=["driver_number", "stint_number", "compound", "average_lap_time", "total_laps"],
    )
    return enrich_driver_columns(df) if df is not None else None


@st.cache_data(show_spinner=False)
def load_stints() -> Optional[pd.DataFrame]:
    """
    Load tire stint records from data/raw/bahrain_2024_stints.csv when present,
    or derive the exact same stint table from data/processed/tire_lap_performance.csv
    (so cloud deployments without data/raw/ remain fully functional).
    """
    raw_path = RAW_DIR / "bahrain_2024_stints.csv"
    df = _read_csv_safe(
        raw_path,
        required_cols=["driver_number", "stint_number", "lap_start", "lap_end", "compound"],
    )
    source = "raw"
    if df is None:
        tl = load_tire_lap_performance()
        if tl is None or not {"lap_start", "lap_end"}.issubset(tl.columns):
            return None
        cols = ["driver_number", "stint_number", "lap_start", "lap_end", "compound"]
        if "tyre_age_at_start" in tl.columns:
            cols.append("tyre_age_at_start")
        df = (
            tl[cols]
            .drop_duplicates(subset=["driver_number", "stint_number"])
            .copy()
        )
        source = "processed"
    df = enrich_driver_columns(df)
    for c in ("stint_number", "lap_start", "lap_end", "tyre_age_at_start"):
        if c in df.columns:
            df[c] = pd.to_numeric(df[c], errors="coerce")
    df["stint_length"] = (df["lap_end"] - df["lap_start"] + 1).clip(lower=0)
    df = df.sort_values(["driver_number", "stint_number"]).reset_index(drop=True)
    df.attrs["source"] = source
    return df


def format_lap_time(seconds: float) -> str:
    """Format seconds as M:SS.mmm (e.g. 92.608 -> 1:32.608)."""
    if seconds is None or pd.isna(seconds):
        return "N/A"
    mins = int(seconds // 60)
    rem = seconds - mins * 60
    return f"{mins}:{rem:06.3f}"


def show_missing_data_error(dataset_label: str, expected_path: str) -> None:
    """Display a friendly error banner instead of crashing when a dataset is missing."""
    st.error(
        f"**Dataset unavailable:** {dataset_label} could not be loaded.\n\n"
        f"Expected file: `{expected_path}`. Verify the file exists and contains the required columns."
    )
