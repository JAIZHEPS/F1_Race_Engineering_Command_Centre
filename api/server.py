"""
Starlette + Uvicorn REST API for the F1 Race Engineering Command Centre.

Serves all processed 2024 Bahrain Grand Prix CSV datasets as JSON endpoints
under /api/* and serves the built React SPA from frontend/dist/.

Run with:
    .\\venv\\Scripts\\python.exe api/server.py
"""

from __future__ import annotations

import math
import os
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import uvicorn
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.cors import CORSMiddleware
from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse
from starlette.routing import Route

# Reuse existing constants & metadata from dashboards.config
import sys

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from dashboards.config import (  # noqa: E402
    COMPOUND_COLORS,
    DRIVER_INFO,
    DRS_CATEGORY_COLORS,
    DRS_CATEGORY_MAP,
    EVENT_INFO,
    OUTLIER_LAP_THRESHOLD_SEC,
    PROCESSED_DIR,
    RAW_DIR,
)

DIST_DIR = PROJECT_ROOT / "frontend" / "dist"


def _clean_num(val: Any, ndigits: int = 3) -> float | None:
    if val is None:
        return None
    try:
        f = float(val)
    except (TypeError, ValueError):
        return None
    if math.isnan(f) or math.isinf(f):
        return None
    return round(f, ndigits)


def _format_lap_time(seconds: float | None) -> str:
    if seconds is None or math.isnan(seconds):
        return "N/A"
    mins = int(seconds // 60)
    rem = seconds - mins * 60
    return f"{mins}:{rem:06.3f}"


def _coerce_bool(series: pd.Series) -> pd.Series:
    if series.dtype == bool:
        return series
    return series.astype(str).str.strip().str.lower().isin({"true", "1", "yes"})


def _enrich_driver(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    nums = pd.to_numeric(out["driver_number"], errors="coerce")
    out["driver_number"] = nums.astype(int)
    out["driver_code"] = nums.map(lambda n: DRIVER_INFO.get(int(n), {}).get("code", str(int(n))))
    out["driver_name"] = nums.map(lambda n: DRIVER_INFO.get(int(n), {}).get("name", f"Driver #{int(n)}"))
    out["team"] = nums.map(lambda n: DRIVER_INFO.get(int(n), {}).get("team", "Unknown"))
    out["team_color"] = nums.map(lambda n: DRIVER_INFO.get(int(n), {}).get("color", "#00D4FF"))
    return out


class DataStore:
    """In-memory cached datasets loaded once at server startup."""

    def __init__(self) -> None:
        self.laps = self._load_laps()
        self.valid_laps = self.laps[
            self.laps["lap_duration"].notna()
            & (self.laps["lap_duration"] > 0)
            & (~self.laps["is_pit_out_lap"])
        ].copy()
        self.driver_perf = _enrich_driver(pd.read_csv(PROCESSED_DIR / "driver_lap_performance.csv"))
        self.sectors = _enrich_driver(pd.read_csv(PROCESSED_DIR / "driver_sector_performance.csv"))
        self.telemetry = self._load_telemetry()
        self.tire_laps = self._load_tire_laps()
        self.tire_compounds = pd.read_csv(PROCESSED_DIR / "tire_compound_performance.csv")
        self.driver_tires = _enrich_driver(pd.read_csv(PROCESSED_DIR / "driver_tire_performance.csv"))
        self.tire_stints_perf = _enrich_driver(pd.read_csv(PROCESSED_DIR / "tire_stint_performance.csv"))
        self.stints, self.stints_source = self._load_stints()

    def _load_laps(self) -> pd.DataFrame:
        df = _enrich_driver(pd.read_csv(PROCESSED_DIR / "bahrain_2024_laps_cleaned.csv"))
        df["lap_duration"] = pd.to_numeric(df["lap_duration"], errors="coerce")
        df["lap_number"] = pd.to_numeric(df["lap_number"], errors="coerce").astype(int)
        for col in ("duration_sector_1", "duration_sector_2", "duration_sector_3", "i1_speed", "i2_speed", "st_speed"):
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors="coerce")
        df["is_pit_out_lap"] = _coerce_bool(df["is_pit_out_lap"])
        if "date_start" in df.columns:
            df["date_start"] = pd.to_datetime(df["date_start"], format="mixed", utc=True, errors="coerce")
        return df

    def _load_telemetry(self) -> pd.DataFrame:
        df = pd.read_csv(PROCESSED_DIR / "verstappen_2024_bahrain_telemetry_cleaned.csv")
        df["date"] = pd.to_datetime(df["date"], format="mixed", utc=True, errors="coerce")
        df = df.dropna(subset=["date"]).sort_values("date").reset_index(drop=True)
        for col in ("speed", "throttle", "brake", "rpm", "n_gear", "drs"):
            df[col] = pd.to_numeric(df[col], errors="coerce")
        df["drs_category"] = df["drs"].map(DRS_CATEGORY_MAP).fillna("Unknown / Indeterminate")
        return df

    def _load_tire_laps(self) -> pd.DataFrame:
        df = _enrich_driver(pd.read_csv(PROCESSED_DIR / "tire_lap_performance.csv"))
        df["lap_duration"] = pd.to_numeric(df["lap_duration"], errors="coerce")
        df["lap_number"] = pd.to_numeric(df["lap_number"], errors="coerce").astype(int)
        for col in ("stint_number", "lap_start", "lap_end", "tyre_age_at_start"):
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors="coerce")
        return df

    def _load_stints(self) -> tuple[pd.DataFrame, str]:
        raw_path = RAW_DIR / "bahrain_2024_stints.csv"
        if raw_path.exists():
            df = pd.read_csv(raw_path)
            source = "raw"
        else:
            cols = ["driver_number", "stint_number", "lap_start", "lap_end", "compound"]
            if "tyre_age_at_start" in self.tire_laps.columns:
                cols.append("tyre_age_at_start")
            df = self.tire_laps[cols].drop_duplicates(subset=["driver_number", "stint_number"]).copy()
            source = "processed"
        df = _enrich_driver(df)
        for col in ("stint_number", "lap_start", "lap_end", "tyre_age_at_start"):
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors="coerce")
        df["stint_length"] = (df["lap_end"] - df["lap_start"] + 1).clip(lower=0)
        return df.sort_values(["driver_number", "stint_number"]).reset_index(drop=True), source


STORE = DataStore()


def _parse_bool_param(request: Request, name: str, default: bool = False) -> bool:
    val = request.query_params.get(name)
    if val is None:
        return default
    return val.strip().lower() in {"1", "true", "yes"}


async def api_health(_: Request) -> JSONResponse:
    return JSONResponse({"status": "ok", "session_key": EVENT_INFO["session_key"]})


async def api_overview(_: Request) -> JSONResponse:
    fastest = STORE.valid_laps.loc[STORE.valid_laps["lap_duration"].idxmin()]
    dp_sorted = STORE.driver_perf.sort_values("average_lap").reset_index(drop=True)
    leader_avg = float(dp_sorted["average_lap"].iloc[0])

    drivers = []
    for idx, r in dp_sorted.iterrows():
        drivers.append({
            "pos": int(idx) + 1,
            "driver_number": int(r["driver_number"]),
            "driver_code": r["driver_code"],
            "driver_name": r["driver_name"],
            "team": r["team"],
            "team_color": r["team_color"],
            "fastest_lap": _clean_num(r["fastest_lap"]),
            "fastest_fmt": _format_lap_time(float(r["fastest_lap"])),
            "average_lap": _clean_num(r["average_lap"]),
            "average_fmt": _format_lap_time(float(r["average_lap"])),
            "slowest_lap": _clean_num(r["slowest_lap"]),
            "total_laps": int(r["total_laps"]),
            "gap_to_leader": _clean_num(float(r["average_lap"]) - leader_avg),
            "is_fastest_lap": int(r["driver_number"]) == int(fastest["driver_number"]),
        })

    compounds = []
    for _, r in STORE.tire_compounds.sort_values("average_lap_time").iterrows():
        c = str(r["compound"])
        compounds.append({
            "compound": c,
            "color": COMPOUND_COLORS.get(c, "#00D4FF"),
            "average_lap_time": _clean_num(r["average_lap_time"]),
            "fastest_lap": _clean_num(r["fastest_lap"]),
            "slowest_lap": _clean_num(r["slowest_lap"]),
            "total_laps": int(r["total_laps"]),
            "drivers": int(r["drivers"]),
        })

    max_speed = int(STORE.telemetry["speed"].max())
    hard_laps = int(STORE.tire_compounds.loc[STORE.tire_compounds["compound"] == "HARD", "total_laps"].iloc[0])
    soft_laps = int(STORE.tire_compounds.loc[STORE.tire_compounds["compound"] == "SOFT", "total_laps"].iloc[0])

    return JSONResponse({
        "event": EVENT_INFO,
        "kpis": {
            "total_drivers": int(STORE.driver_perf["driver_number"].nunique()),
            "total_laps": len(STORE.laps),
            "valid_laps": len(STORE.valid_laps),
            "telemetry_records": len(STORE.telemetry),
            "total_stints": len(STORE.stints),
            "fastest_lap": _clean_num(fastest["lap_duration"]),
            "fastest_lap_fmt": _format_lap_time(float(fastest["lap_duration"])),
            "fastest_driver_code": str(fastest["driver_code"]),
            "fastest_driver_name": str(fastest["driver_name"]),
            "fastest_driver_number": int(fastest["driver_number"]),
            "fastest_lap_number": int(fastest["lap_number"]),
            "max_speed_ver": max_speed,
            "compounds": [c["compound"] for c in compounds],
        },
        "drivers": drivers,
        "compounds": compounds,
        "ticker": [
            f"EVENT: {EVENT_INFO['event_name'].upper()} · KEY {EVENT_INFO['session_key']}",
            f"FASTEST LAP: {fastest['driver_code']} {_format_lap_time(float(fastest['lap_duration']))} (L{int(fastest['lap_number'])})",
            f"VER PEAK SPEED: {max_speed} KM/H",
            f"HARD STINT LAPS: {hard_laps} · SOFT STINT LAPS: {soft_laps}",
            "COMPOUNDS IN DATA: HARD / SOFT ONLY (NO MEDIUM)",
            "OUTLIER: #2 SAR L10 161.860S (S1 83.300S)",
            "BRAKE SIGNAL: BINARY 0/100 (NOT HYDRAULIC PRESSURE)",
            f"PIT-OUT FLAGS: {int(STORE.laps['is_pit_out_lap'].sum())}",
        ],
    })


async def api_drivers(_: Request) -> JSONResponse:
    dp = STORE.driver_perf.sort_values("average_lap").reset_index(drop=True)
    leader_avg = float(dp["average_lap"].iloc[0])
    leader_fast = float(dp["fastest_lap"].min())
    best_lap_driver = int(dp.loc[dp["fastest_lap"].idxmin(), "driver_number"])

    stint_map = {}
    for dnum, grp in STORE.stints.groupby("driver_number"):
        stint_map[int(dnum)] = grp["compound"].astype(str).tolist()

    sec_map = STORE.sectors.set_index("driver_number")[
        ["duration_sector_1", "duration_sector_2", "duration_sector_3"]
    ].to_dict(orient="index")

    trap_agg = (
        STORE.valid_laps.groupby("driver_number")
        .agg(st_max=("st_speed", "max"), st_mean=("st_speed", "mean"))
        .to_dict(orient="index")
    )

    rows = []
    for idx, r in dp.iterrows():
        dnum = int(r["driver_number"])
        sec = sec_map.get(dnum, {})
        trp = trap_agg.get(dnum, {})
        rows.append({
            "pos": int(idx) + 1,
            "driver_number": dnum,
            "driver_code": r["driver_code"],
            "driver_name": r["driver_name"],
            "team": r["team"],
            "team_color": r["team_color"],
            "fastest_lap": _clean_num(r["fastest_lap"]),
            "fastest_fmt": _format_lap_time(float(r["fastest_lap"])),
            "average_lap": _clean_num(r["average_lap"]),
            "average_fmt": _format_lap_time(float(r["average_lap"])),
            "slowest_lap": _clean_num(r["slowest_lap"]),
            "total_laps": int(r["total_laps"]),
            "gap_avg": _clean_num(float(r["average_lap"]) - leader_avg),
            "gap_fast": _clean_num(float(r["fastest_lap"]) - leader_fast),
            "is_purple_lap": dnum == best_lap_driver,
            "compounds": stint_map.get(dnum, []),
            "s1": _clean_num(sec.get("duration_sector_1")),
            "s2": _clean_num(sec.get("duration_sector_2")),
            "s3": _clean_num(sec.get("duration_sector_3")),
            "st_max": _clean_num(trp.get("st_max"), 1),
            "st_mean": _clean_num(trp.get("st_mean"), 1),
        })

    return JSONResponse({
        "drivers": rows,
        "teams": sorted(dp["team"].unique().tolist()),
    })


async def api_telemetry(request: Request) -> JSONResponse:
    scope = request.query_params.get("scope", "full").lower()
    resample = request.query_params.get("resample", "15s")
    if resample not in {"5s", "10s", "15s", "20s", "30s", "60s"}:
        resample = "15s"

    df = STORE.telemetry
    if scope == "moving":
        df = df[df["speed"] > 0].copy()

    peak_row = df.loc[df["speed"].idxmax()]
    indexed = df.set_index("date").sort_index()
    agg = indexed.resample(resample).agg(
        speed_mean=("speed", "mean"),
        speed_max=("speed", "max"),
        rpm_mean=("rpm", "mean"),
        throttle_mean=("throttle", "mean"),
        brake_mean=("brake", "mean"),
        gear_mean=("n_gear", "mean"),
    ).dropna(subset=["speed_mean"])

    timeline = [
        {
            "ts": ts.strftime("%H:%M:%S"),
            "iso": ts.isoformat(),
            "speed_mean": _clean_num(r["speed_mean"], 1),
            "speed_max": _clean_num(r["speed_max"], 1),
            "rpm_mean": _clean_num(r["rpm_mean"], 0),
            "throttle_mean": _clean_num(r["throttle_mean"], 1),
            "brake_mean": _clean_num(r["brake_mean"], 1),
            "gear_mean": _clean_num(r["gear_mean"], 2),
        }
        for ts, r in agg.iterrows()
    ]

    # Speed histogram (20 km/h bins up to 340)
    counts, edges = np.histogram(df["speed"].dropna(), bins=np.arange(0, 360, 20))
    speed_hist = [
        {"bin": f"{int(edges[i])}–{int(edges[i+1])}", "mid": int((edges[i] + edges[i + 1]) / 2), "count": int(counts[i])}
        for i in range(len(counts))
    ]

    # Speed vs RPM scatter (sampled cleanly from resampled bins for speed/readability)
    speed_rpm = [
        {"rpm": p["rpm_mean"], "speed": p["speed_mean"]}
        for p in timeline
        if p["rpm_mean"] is not None and p["speed_mean"] is not None
    ]

    # Throttle bands
    bins = [-1, 0, 25, 50, 75, 99, 100]
    labels = ["0%", "1–25%", "26–50%", "51–75%", "76–99%", "100%"]
    thr_counts = pd.cut(df["throttle"], bins=bins, labels=labels).value_counts().reindex(labels, fill_value=0)
    throttle_bands = [{"band": lbl, "count": int(thr_counts[lbl])} for lbl in labels]

    brake_active = int((df["brake"] > 0).sum())
    full_throttle = int((df["throttle"] == 100).sum())

    return JSONResponse({
        "driver": {
            "number": EVENT_INFO["telemetry_driver_number"],
            "code": EVENT_INFO["telemetry_driver_code"],
            "name": EVENT_INFO["telemetry_driver_name"],
        },
        "scope": scope,
        "resample": resample,
        "kpis": {
            "total_samples": len(df),
            "max_speed": _clean_num(df["speed"].max(), 0),
            "avg_speed": _clean_num(df["speed"].mean(), 2),
            "min_speed": _clean_num(df["speed"].min(), 0),
            "peak_time_utc": peak_row["date"].strftime("%H:%M:%S UTC"),
            "peak_gear": int(peak_row["n_gear"]),
            "max_rpm": int(df["rpm"].max()),
            "avg_rpm": int(df["rpm"].mean()),
            "avg_throttle": _clean_num(df["throttle"].mean(), 2),
            "full_throttle_samples": full_throttle,
            "full_throttle_pct": _clean_num(full_throttle / len(df) * 100, 2),
            "brake_active_samples": brake_active,
            "braking_freq_pct": _clean_num(brake_active / len(df) * 100, 2),
            "brake_unique_values": [int(v) for v in sorted(df["brake"].dropna().unique().tolist())],
            "start_utc": STORE.telemetry["date"].min().strftime("%H:%M:%S UTC"),
            "end_utc": STORE.telemetry["date"].max().strftime("%H:%M:%S UTC"),
        },
        "timeline": timeline,
        "speed_histogram": speed_hist,
        "speed_vs_rpm": speed_rpm,
        "throttle_bands": throttle_bands,
    })


async def api_gears(_: Request) -> JSONResponse:
    df = STORE.telemetry
    zero_count = int((df["n_gear"] == 0).sum())
    numbered_df = df[(df["n_gear"] >= 1) & (df["n_gear"] <= 8)].copy()
    total_numbered = len(numbered_df)

    stats = (
        numbered_df.groupby("n_gear")
        .agg(
            samples=("speed", "count"),
            avg_speed=("speed", "mean"),
            max_speed=("speed", "max"),
            avg_rpm=("rpm", "mean"),
        )
        .reset_index()
        .sort_values("n_gear")
    )

    gears = [
        {
            "gear": int(r["n_gear"]),
            "label": f"G{int(r['n_gear'])}",
            "samples": int(r["samples"]),
            "share_pct": _clean_num(int(r["samples"]) / total_numbered * 100, 2),
            "avg_speed": _clean_num(r["avg_speed"], 1),
            "max_speed": _clean_num(r["max_speed"], 0),
            "avg_rpm": _clean_num(r["avg_rpm"], 0),
        }
        for _, r in stats.iterrows()
    ]

    most_row = max(gears, key=lambda g: g["samples"])
    tl = numbered_df.set_index("date")["n_gear"].sort_index().resample("30s").mean().dropna()
    timeline = [{"ts": ts.strftime("%H:%M:%S"), "gear": _clean_num(v, 2)} for ts, v in tl.items()]

    return JSONResponse({
        "kpis": {
            "max_gear": max(g["gear"] for g in gears),
            "most_recorded_gear": most_row["gear"],
            "most_recorded_samples": most_row["samples"],
            "most_recorded_pct": most_row["share_pct"],
            "zero_gear_samples": zero_count,
            "zero_gear_pct": _clean_num(zero_count / len(df) * 100, 2),
            "numbered_samples": total_numbered,
            "total_samples": len(df),
        },
        "gears": gears,
        "timeline": timeline,
    })


async def api_drs(_: Request) -> JSONResponse:
    df = STORE.telemetry
    total = len(df)
    cat_order = [
        ("DRS ON (Confirmed Active)", "DRS ON", "Codes 10, 12, 14"),
        ("DRS OFF (Confirmed Inactive)", "DRS OFF", "Codes 0, 1"),
        ("DRS Eligible (Detected)", "Eligible", "Code 8"),
        ("Unknown / Indeterminate", "Unknown", "Codes 2, 3"),
    ]
    cat_counts = df["drs_category"].value_counts()

    categories = []
    for full_name, short_name, codes_note in cat_order:
        cnt = int(cat_counts.get(full_name, 0))
        categories.append({
            "category": full_name,
            "short": short_name,
            "codes_note": codes_note,
            "samples": cnt,
            "pct": _clean_num(cnt / total * 100, 4),
            "color": DRS_CATEGORY_COLORS.get(full_name, "#9CA3AF"),
        })

    raw_rows = []
    for code, grp in df.groupby("drs"):
        cat = str(grp["drs_category"].iloc[0])
        raw_rows.append({
            "code": int(code),
            "label": f"Code {int(code)}",
            "category": cat,
            "color": DRS_CATEGORY_COLORS.get(cat, "#9CA3AF"),
            "samples": len(grp),
            "pct": _clean_num(len(grp) / total * 100, 4),
            "avg_speed": _clean_num(grp["speed"].mean(), 1),
        })
    raw_rows.sort(key=lambda r: r["code"])

    events_df = df[df["drs"] >= 2].copy()
    events = [
        {
            "ts": r["date"].strftime("%H:%M:%S"),
            "minute_idx": idx,
            "speed": _clean_num(r["speed"], 0),
            "code": int(r["drs"]),
            "gear": int(r["n_gear"]),
            "throttle": int(r["throttle"]),
            "category": r["drs_category"],
            "color": DRS_CATEGORY_COLORS.get(r["drs_category"], "#9CA3AF"),
        }
        for idx, (_, r) in enumerate(events_df.iterrows())
    ]

    return JSONResponse({
        "total_samples": total,
        "categories": categories,
        "raw_codes": raw_rows,
        "events": events,
    })


async def api_laps(request: Request) -> JSONResponse:
    exclude_outliers = _parse_bool_param(request, "exclude_outliers", False)
    all_valid = STORE.valid_laps
    outliers_df = all_valid[all_valid["lap_duration"] > OUTLIER_LAP_THRESHOLD_SEC].copy()

    working = (
        all_valid[all_valid["lap_duration"] <= OUTLIER_LAP_THRESHOLD_SEC].copy()
        if exclude_outliers
        else all_valid.copy()
    )

    fastest_row = working.loc[working["lap_duration"].idxmin()]
    slowest_row = working.loc[working["lap_duration"].idxmax()]

    drv_summary = (
        working.groupby(["driver_number", "driver_code", "driver_name", "team", "team_color"], as_index=False)
        .agg(
            fastest_lap=("lap_duration", "min"),
            average_lap=("lap_duration", "mean"),
            slowest_lap=("lap_duration", "max"),
            total_laps=("lap_number", "count"),
        )
        .sort_values("average_lap")
        .reset_index(drop=True)
    )
    leader_avg = float(drv_summary["average_lap"].iloc[0])
    leader_fast = float(drv_summary["fastest_lap"].min())

    drivers = [
        {
            "rank": int(idx) + 1,
            "driver_number": int(r["driver_number"]),
            "driver_code": r["driver_code"],
            "driver_name": r["driver_name"],
            "team": r["team"],
            "team_color": r["team_color"],
            "fastest_lap": _clean_num(r["fastest_lap"]),
            "average_lap": _clean_num(r["average_lap"]),
            "slowest_lap": _clean_num(r["slowest_lap"]),
            "total_laps": int(r["total_laps"]),
            "gap_avg": _clean_num(float(r["average_lap"]) - leader_avg),
            "gap_fast": _clean_num(float(r["fastest_lap"]) - leader_fast),
        }
        for idx, r in drv_summary.iterrows()
    ]

    trend_df = working.groupby("lap_number")["lap_duration"].agg(["mean", "median", "min"]).reset_index()
    trend = [
        {
            "lap": int(r["lap_number"]),
            "mean": _clean_num(r["mean"]),
            "median": _clean_num(r["median"]),
            "min": _clean_num(r["min"]),
        }
        for _, r in trend_df.iterrows()
    ]

    outliers = [
        {
            "driver_number": int(r["driver_number"]),
            "driver_code": r["driver_code"],
            "driver_name": r["driver_name"],
            "lap_number": int(r["lap_number"]),
            "lap_duration": _clean_num(r["lap_duration"]),
            "s1": _clean_num(r["duration_sector_1"]),
            "s2": _clean_num(r["duration_sector_2"]),
            "s3": _clean_num(r["duration_sector_3"]),
        }
        for _, r in outliers_df.iterrows()
    ]

    return JSONResponse({
        "exclude_outliers": exclude_outliers,
        "outlier_threshold": OUTLIER_LAP_THRESHOLD_SEC,
        "kpis": {
            "fastest_lap": _clean_num(fastest_row["lap_duration"]),
            "fastest_fmt": _format_lap_time(float(fastest_row["lap_duration"])),
            "fastest_driver": f"{fastest_row['driver_code']} (#{int(fastest_row['driver_number'])})",
            "fastest_lap_num": int(fastest_row["lap_number"]),
            "average_lap": _clean_num(working["lap_duration"].mean()),
            "median_lap": _clean_num(working["lap_duration"].median()),
            "slowest_lap": _clean_num(slowest_row["lap_duration"]),
            "slowest_driver": f"{slowest_row['driver_code']} (#{int(slowest_row['driver_number'])})",
            "slowest_lap_num": int(slowest_row["lap_number"]),
            "valid_laps": len(working),
            "outlier_count": len(outliers),
        },
        "drivers": drivers,
        "trend": trend,
        "outliers": outliers,
    })


async def api_sectors(_: Request) -> JSONResponse:
    df = STORE.sectors.copy()
    df["total_avg"] = df["duration_sector_1"] + df["duration_sector_2"] + df["duration_sector_3"]
    df = df.sort_values("total_avg").reset_index(drop=True)

    bests = {}
    for key, col in [("s1", "duration_sector_1"), ("s2", "duration_sector_2"), ("s3", "duration_sector_3")]:
        row = df.loc[df[col].idxmin()]
        bests[key] = {
            "driver_code": row["driver_code"],
            "driver_name": row["driver_name"],
            "driver_number": int(row["driver_number"]),
            "team": row["team"],
            "team_color": row["team_color"],
            "time": _clean_num(row[col]),
        }

    composite = round(bests["s1"]["time"] + bests["s2"]["time"] + bests["s3"]["time"], 3)
    s1_min = float(df["duration_sector_1"].min())
    s2_min = float(df["duration_sector_2"].min())
    s3_min = float(df["duration_sector_3"].min())

    rows = [
        {
            "rank": int(idx) + 1,
            "driver_number": int(r["driver_number"]),
            "driver_code": r["driver_code"],
            "driver_name": r["driver_name"],
            "team": r["team"],
            "team_color": r["team_color"],
            "s1": _clean_num(r["duration_sector_1"]),
            "s2": _clean_num(r["duration_sector_2"]),
            "s3": _clean_num(r["duration_sector_3"]),
            "s1_delta": _clean_num(float(r["duration_sector_1"]) - s1_min),
            "s2_delta": _clean_num(float(r["duration_sector_2"]) - s2_min),
            "s3_delta": _clean_num(float(r["duration_sector_3"]) - s3_min),
            "total": _clean_num(r["total_avg"]),
        }
        for idx, r in df.iterrows()
    ]

    return JSONResponse({
        "bests": bests,
        "composite_best": composite,
        "drivers": rows,
    })


async def api_tires(request: Request) -> JSONResponse:
    exclude_outlier = _parse_bool_param(request, "exclude_outlier", False)
    laps_df = (
        STORE.tire_laps[STORE.tire_laps["lap_duration"] <= OUTLIER_LAP_THRESHOLD_SEC].copy()
        if exclude_outlier
        else STORE.tire_laps.copy()
    )

    if exclude_outlier:
        comp_df = (
            laps_df.groupby("compound", as_index=False)
            .agg(
                average_lap_time=("lap_duration", "mean"),
                fastest_lap=("lap_duration", "min"),
                slowest_lap=("lap_duration", "max"),
                total_laps=("lap_duration", "count"),
                drivers=("driver_number", "nunique"),
            )
            .sort_values("average_lap_time")
        )
        piv = (
            laps_df.groupby(["driver_number", "driver_code", "driver_name", "team", "team_color", "compound"])["lap_duration"]
            .mean()
            .unstack()
            .reset_index()
        )
        if "HARD" in piv.columns and "SOFT" in piv.columns:
            piv["soft_minus_hard"] = piv["SOFT"] - piv["HARD"]
    else:
        comp_df = STORE.tire_compounds.copy()
        piv = STORE.driver_tires.copy()

    compounds = [
        {
            "compound": str(r["compound"]),
            "color": COMPOUND_COLORS.get(str(r["compound"]), "#00D4FF"),
            "average_lap_time": _clean_num(r["average_lap_time"]),
            "fastest_lap": _clean_num(r["fastest_lap"]),
            "slowest_lap": _clean_num(r["slowest_lap"]),
            "total_laps": int(r["total_laps"]),
            "drivers": int(r["drivers"]),
        }
        for _, r in comp_df.iterrows()
    ]

    driver_comparison = []
    if "HARD" in piv.columns:
        piv = piv.sort_values("HARD")
    for _, r in piv.iterrows():
        driver_comparison.append({
            "driver_number": int(r["driver_number"]),
            "driver_code": r["driver_code"],
            "driver_name": r["driver_name"],
            "team": r["team"],
            "team_color": r["team_color"],
            "HARD": _clean_num(r.get("HARD")),
            "SOFT": _clean_num(r.get("SOFT")),
            "soft_minus_hard": _clean_num(r.get("soft_minus_hard")),
        })

    # Lap number progression merged by lap_number so Recharts renders cleanly
    lp = laps_df.groupby(["lap_number", "compound"])["lap_duration"].mean().unstack().reset_index()
    progression = [
        {
            "lap": int(r["lap_number"]),
            "HARD": _clean_num(r.get("HARD")),
            "SOFT": _clean_num(r.get("SOFT")),
        }
        for _, r in lp.sort_values("lap_number").iterrows()
    ]

    stints = [
        {
            "driver_number": int(r["driver_number"]),
            "driver_code": r["driver_code"],
            "driver_name": r["driver_name"],
            "team": r["team"],
            "stint_number": int(r["stint_number"]),
            "compound": str(r["compound"]),
            "color": COMPOUND_COLORS.get(str(r["compound"]), "#00D4FF"),
            "average_lap_time": _clean_num(r["average_lap_time"]),
            "fastest_lap": _clean_num(r["fastest_lap"]),
            "slowest_lap": _clean_num(r["slowest_lap"]),
            "total_laps": int(r["total_laps"]),
        }
        for _, r in STORE.tire_stints_perf.sort_values(["driver_number", "stint_number"]).iterrows()
    ]

    return JSONResponse({
        "exclude_outlier": exclude_outlier,
        "compounds": compounds,
        "driver_comparison": driver_comparison,
        "progression": progression,
        "stints": stints,
    })


async def api_strategy(_: Request) -> JSONResponse:
    pace_order = {
        int(r["driver_number"]): idx
        for idx, r in STORE.driver_perf.sort_values("average_lap").reset_index(drop=True).iterrows()
    }

    drivers = []
    for dnum, grp in STORE.stints.sort_values(["driver_number", "stint_number"]).groupby("driver_number"):
        dnum = int(dnum)
        stint_list = []
        for _, r in grp.iterrows():
            stint_list.append({
                "stint_number": int(r["stint_number"]),
                "compound": str(r["compound"]),
                "color": COMPOUND_COLORS.get(str(r["compound"]), "#00D4FF"),
                "lap_start": int(r["lap_start"]),
                "lap_end": int(r["lap_end"]),
                "length": int(r["stint_length"]),
                "tyre_age_at_start": _clean_num(r.get("tyre_age_at_start"), 0),
            })
        seq = " → ".join(s["compound"] for s in stint_list)
        stop_laps = [s["lap_end"] for s in stint_list[:-1]]
        drivers.append({
            "driver_number": dnum,
            "driver_code": grp["driver_code"].iloc[0],
            "driver_name": grp["driver_name"].iloc[0],
            "team": grp["team"].iloc[0],
            "team_color": grp["team_color"].iloc[0],
            "pace_order": pace_order.get(dnum, 99),
            "stint_count": len(stint_list),
            "transitions": max(0, len(stint_list) - 1),
            "sequence": seq,
            "stop_laps": stop_laps,
            "total_laps": sum(s["length"] for s in stint_list),
            "stints": stint_list,
        })
    drivers.sort(key=lambda d: d["pace_order"])

    seq_counts: dict[str, int] = {}
    for d in drivers:
        seq_counts[d["sequence"]] = seq_counts.get(d["sequence"], 0) + 1
    patterns = [
        {"sequence": k, "drivers": v}
        for k, v in sorted(seq_counts.items(), key=lambda x: -x[1])
    ]

    length_stats = []
    for comp, grp in STORE.stints.groupby("compound"):
        vals = grp["stint_length"].dropna()
        length_stats.append({
            "compound": str(comp),
            "color": COMPOUND_COLORS.get(str(comp), "#00D4FF"),
            "min": int(vals.min()),
            "q1": _clean_num(vals.quantile(0.25), 1),
            "median": _clean_num(vals.median(), 1),
            "mean": _clean_num(vals.mean(), 1),
            "q3": _clean_num(vals.quantile(0.75), 1),
            "max": int(vals.max()),
            "count": len(vals),
        })

    return JSONResponse({
        "source": STORE.stints_source,
        "max_lap": int(STORE.stints["lap_end"].max()),
        "total_stints": len(STORE.stints),
        "total_transitions": sum(d["transitions"] for d in drivers),
        "pit_out_flags": int(STORE.laps["is_pit_out_lap"].sum()),
        "avg_stint_length": _clean_num(STORE.stints["stint_length"].mean(), 1),
        "min_stint_length": int(STORE.stints["stint_length"].min()),
        "max_stint_length": int(STORE.stints["stint_length"].max()),
        "drivers": drivers,
        "patterns": patterns,
        "length_stats": length_stats,
    })


async def api_compare(request: Request) -> JSONResponse:
    raw = request.query_params.get("drivers", "1,11,55")
    try:
        sel_nums = [int(x.strip()) for x in raw.split(",") if x.strip()]
    except ValueError:
        sel_nums = [1, 11, 55]
    if len(sel_nums) < 2:
        sel_nums = [1, 11]

    clip_outliers = _parse_bool_param(request, "clip_outliers", True)

    perf_sub = STORE.driver_perf[STORE.driver_perf["driver_number"].isin(sel_nums)].copy()
    perf_sub["ord"] = perf_sub["driver_number"].apply(lambda n: sel_nums.index(int(n)))
    perf_sub = perf_sub.sort_values("ord")
    best_avg = float(perf_sub["average_lap"].min()) if not perf_sub.empty else 0.0

    sec_map = STORE.sectors.set_index("driver_number").to_dict(orient="index")
    tire_map = STORE.driver_tires.set_index("driver_number").to_dict(orient="index")

    summary = []
    for _, r in perf_sub.iterrows():
        dnum = int(r["driver_number"])
        sec = sec_map.get(dnum, {})
        tir = tire_map.get(dnum, {})
        dl = STORE.valid_laps[STORE.valid_laps["driver_number"] == dnum]
        summary.append({
            "driver_number": dnum,
            "driver_code": r["driver_code"],
            "driver_name": r["driver_name"],
            "team": r["team"],
            "team_color": r["team_color"],
            "average_lap": _clean_num(r["average_lap"]),
            "fastest_lap": _clean_num(r["fastest_lap"]),
            "slowest_lap": _clean_num(r["slowest_lap"]),
            "total_laps": int(r["total_laps"]),
            "gap_to_best": _clean_num(float(r["average_lap"]) - best_avg),
            "s1": _clean_num(sec.get("duration_sector_1")),
            "s2": _clean_num(sec.get("duration_sector_2")),
            "s3": _clean_num(sec.get("duration_sector_3")),
            "HARD": _clean_num(tir.get("HARD")),
            "SOFT": _clean_num(tir.get("SOFT")),
            "i1_mean": _clean_num(dl["i1_speed"].mean(), 1),
            "i2_mean": _clean_num(dl["i2_speed"].mean(), 1),
            "st_mean": _clean_num(dl["st_speed"].mean(), 1),
            "st_max": _clean_num(dl["st_speed"].max(), 1),
        })

    # Aligned lap-by-lap table for Recharts multi-line trace
    max_lap = int(STORE.valid_laps["lap_number"].max())
    lap_subset = STORE.valid_laps[STORE.valid_laps["driver_number"].isin(sel_nums)].copy()
    if clip_outliers:
        lap_subset = lap_subset[lap_subset["lap_duration"] <= 110]
    pivot = lap_subset.pivot_table(index="lap_number", columns="driver_code", values="lap_duration", aggfunc="first")

    traces = []
    for lap_num in range(1, max_lap + 1):
        if lap_num not in pivot.index:
            continue
        point: dict[str, Any] = {"lap": lap_num}
        for s in summary:
            code = s["driver_code"]
            if code in pivot.columns:
                point[code] = _clean_num(pivot.loc[lap_num, code])
        traces.append(point)

    ver_telemetry = None
    if 1 in sel_nums:
        mv = STORE.telemetry[STORE.telemetry["speed"] > 0]
        ver_telemetry = {
            "total_samples": len(STORE.telemetry),
            "moving_samples": len(mv),
            "max_speed": _clean_num(mv["speed"].max(), 0),
            "avg_moving_speed": _clean_num(mv["speed"].mean(), 1),
            "max_rpm": int(mv["rpm"].max()),
        }

    return JSONResponse({
        "summary": summary,
        "traces": traces,
        "clip_outliers": clip_outliers,
        "ver_telemetry": ver_telemetry,
    })


async def spa_fallback(request: Request):
    """Serve built React assets from frontend/dist/, falling back to index.html for SPA routes."""
    if not DIST_DIR.exists():
        return JSONResponse(
            {"error": "frontend/dist not built yet. Run `npm run build` inside frontend/."},
            status_code=503,
        )
    req_path = request.path_params.get("path", "").lstrip("/")
    if req_path:
        candidate = (DIST_DIR / req_path).resolve()
        if str(candidate).startswith(str(DIST_DIR.resolve())) and candidate.is_file():
            return FileResponse(candidate)
    index = DIST_DIR / "index.html"
    if index.is_file():
        return FileResponse(index)
    return JSONResponse({"error": "index.html not found in frontend/dist"}, status_code=404)


routes = [
    Route("/api/health", api_health),
    Route("/api/overview", api_overview),
    Route("/api/drivers", api_drivers),
    Route("/api/telemetry", api_telemetry),
    Route("/api/gears", api_gears),
    Route("/api/drs", api_drs),
    Route("/api/laps", api_laps),
    Route("/api/sectors", api_sectors),
    Route("/api/tires", api_tires),
    Route("/api/strategy", api_strategy),
    Route("/api/compare", api_compare),
    Route("/", spa_fallback),
    Route("/{path:path}", spa_fallback),
]

app = Starlette(
    routes=routes,
    middleware=[
        Middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_methods=["GET"],
            allow_headers=["*"],
        )
    ],
)

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    default_host = "0.0.0.0" if "PORT" in os.environ else "127.0.0.1"
    host = os.environ.get("HOST", default_host)
    uvicorn.run(app, host=host, port=port, log_level="info")
