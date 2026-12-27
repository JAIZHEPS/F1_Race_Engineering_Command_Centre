"""Page 7: Lap Time Analysis — Valid laps, pagination (10/screen), and outlier inspection."""

import math

import plotly.graph_objects as go
import streamlit as st

from dashboards.charts import apply_dark_layout
from dashboards.components import (
    plotly_render,
    render_callout,
    render_kpi_row,
    render_page_header,
    render_section_heading,
)
from dashboards.config import COLORS, DRIVER_COLORS, OUTLIER_LAP_THRESHOLD_SEC
from dashboards.data_loader import (
    format_lap_time,
    load_valid_laps,
    show_missing_data_error,
)


def render() -> None:
    render_page_header(
        title="Lap Time Analysis",
        subtitle="Valid race lap distribution, fastest lap comparison, outlier inspection, and paginated driver view",
    )

    valid_laps = load_valid_laps()
    if valid_laps is None or len(valid_laps) == 0:
        show_missing_data_error(
            "Cleaned lap data",
            "data/processed/bahrain_2024_laps_cleaned.csv",
        )
        return

    # Outlier inspection controls
    render_section_heading("ANALYSIS CONTROLS")
    c1, c2 = st.columns([1.4, 1.0])
    with c1:
        exclude_outliers = st.checkbox(
            f"Exclude extreme outlier laps (> {OUTLIER_LAP_THRESHOLD_SEC:.0f}s, e.g., 161.860s SAR Lap 10)",
            value=False,
            key="lap_exclude_outliers",
        )
    with c2:
        drivers_per_page = 10
        st.caption(f"Driver chart pagination: **{drivers_per_page} drivers per page**")

    outliers = valid_laps[valid_laps["lap_duration"] > OUTLIER_LAP_THRESHOLD_SEC].copy()
    working = (
        valid_laps[valid_laps["lap_duration"] <= OUTLIER_LAP_THRESHOLD_SEC].copy()
        if exclude_outliers
        else valid_laps.copy()
    )

    if working.empty:
        st.warning("No laps remain after filtering.")
        return

    fastest_row = working.loc[working["lap_duration"].idxmin()]
    slowest_row = working.loc[working["lap_duration"].idxmax()]
    avg_lap = float(working["lap_duration"].mean())
    median_lap = float(working["lap_duration"].median())

    render_section_heading("OVERALL LAP TIME KPIs")
    render_kpi_row(
        [
            {
                "label": "FASTEST LAP",
                "value": f"{fastest_row['lap_duration']:.3f}s",
                "sub": f"{fastest_row['driver_code']} (#{int(fastest_row['driver_number'])}) · Lap {int(fastest_row['lap_number'])}",
                "accent": COLORS["green"],
                "value_color": COLORS["green"],
            },
            {
                "label": "AVERAGE LAP TIME",
                "value": f"{avg_lap:.3f}s",
                "sub": f"Median: {median_lap:.3f}s · {format_lap_time(avg_lap)}",
                "accent": COLORS["cyan"],
            },
            {
                "label": "SLOWEST LAP",
                "value": f"{slowest_row['lap_duration']:.3f}s",
                "sub": f"{slowest_row['driver_code']} (#{int(slowest_row['driver_number'])}) · Lap {int(slowest_row['lap_number'])}",
                "accent": COLORS["red"],
            },
            {
                "label": "VALID LAPS ANALYZED",
                "value": f"{len(working):,}",
                "sub": f"{len(outliers)} outlier(s) > {OUTLIER_LAP_THRESHOLD_SEC:.0f}s detected",
                "accent": COLORS["amber"],
            },
        ]
    )

    # Driver-level summary computed from working view (matches driver_lap_performance.csv when outliers included)
    driver_summary = (
        working.groupby(["driver_number", "driver_code", "driver_name", "team"], as_index=False)
        .agg(
            fastest_lap=("lap_duration", "min"),
            average_lap=("lap_duration", "mean"),
            slowest_lap=("lap_duration", "max"),
            total_laps=("lap_number", "count"),
        )
        .sort_values("average_lap", ascending=True)
        .reset_index(drop=True)
    )
    driver_summary["driver_label"] = (
        driver_summary["driver_code"] + " (#" + driver_summary["driver_number"].astype(str) + ")"
    )

    # Paginated Driver Average Lap Chart (10 drivers per page)
    render_section_heading("DRIVER-WISE AVERAGE LAP TIME (PAGINATED)")
    total_pages = max(1, math.ceil(len(driver_summary) / drivers_per_page))
    page_num = st.radio(
        "Select Driver Page",
        options=list(range(1, total_pages + 1)),
        format_func=lambda p: (
            f"Page {p} of {total_pages} "
            f"(P{(p - 1) * drivers_per_page + 1}–P{min(p * drivers_per_page, len(driver_summary))})"
        ),
        horizontal=True,
        key="lap_driver_page",
    )

    start_idx = (page_num - 1) * drivers_per_page
    end_idx = start_idx + drivers_per_page
    page_df = driver_summary.iloc[start_idx:end_idx].copy()

    fig_avg = go.Figure(
        go.Bar(
            x=page_df["average_lap"],
            y=page_df["driver_label"],
            orientation="h",
            marker=dict(
                color=[DRIVER_COLORS.get(c, COLORS["cyan"]) for c in page_df["driver_code"]],
                line=dict(width=0),
            ),
            text=[f"{v:.3f}s" for v in page_df["average_lap"]],
            textposition="outside",
            customdata=page_df[["driver_name", "team", "fastest_lap", "total_laps"]],
            hovertemplate=(
                "<b>%{y} — %{customdata[0]}</b><br>"
                "Team: %{customdata[1]}<br>"
                "Average Lap: %{x:.3f}s<br>"
                "Fastest Lap: %{customdata[2]:.3f}s<br>"
                "Valid Laps: %{customdata[3]}<extra></extra>"
            ),
        )
    )
    apply_dark_layout(
        fig_avg,
        title=f"Average Valid Lap Time — Drivers P{start_idx + 1} to P{min(end_idx, len(driver_summary))}",
        xaxis_title="Average Lap Time (s)",
        yaxis_title="",
        height=440,
        showlegend=False,
    )
    fig_avg.update_yaxes(autorange="reversed")
    x_min = max(85, float(page_df["average_lap"].min()) - 0.8)
    x_max = float(page_df["average_lap"].max()) + 0.9
    fig_avg.update_xaxes(range=[x_min, x_max])
    plotly_render(fig_avg, key="lap_avg_paginated")

    # Fastest Lap Comparison (full field sorted by fastest lap)
    render_section_heading("FASTEST LAP COMPARISON (ALL DRIVERS)")
    fast_sorted = driver_summary.sort_values("fastest_lap", ascending=True).copy()
    fast_sorted["gap_to_best"] = fast_sorted["fastest_lap"] - fast_sorted["fastest_lap"].min()

    fig_fast = go.Figure(
        go.Bar(
            x=fast_sorted["driver_code"],
            y=fast_sorted["fastest_lap"],
            marker=dict(
                color=[
                    COLORS["green"] if i == 0 else DRIVER_COLORS.get(c, COLORS["cyan"])
                    for i, c in enumerate(fast_sorted["driver_code"])
                ],
                line=dict(width=0),
            ),
            customdata=fast_sorted[["driver_name", "team", "gap_to_best"]],
            hovertemplate=(
                "<b>%{x} — %{customdata[0]}</b><br>"
                "Team: %{customdata[1]}<br>"
                "Fastest Lap: %{y:.3f}s<br>"
                "Gap to Fastest: +%{customdata[2]:.3f}s<extra></extra>"
            ),
        )
    )
    apply_dark_layout(
        fig_fast,
        title="Fastest Valid Race Lap by Driver (seconds — lower is faster)",
        xaxis_title="Driver",
        yaxis_title="Fastest Lap Time (s)",
        height=410,
        showlegend=False,
    )
    fig_fast.update_yaxes(
        range=[
            max(85, float(fast_sorted["fastest_lap"].min()) - 1.2),
            float(fast_sorted["fastest_lap"].max()) + 0.8,
        ]
    )
    plotly_render(fig_fast, key="lap_fastest_comparison")

    # Lap time evolution across race lap number
    render_section_heading("FIELD LAP TIME EVOLUTION & DISTRIBUTION")
    lap_trend = (
        working.groupby("lap_number")["lap_duration"]
        .agg(["median", "mean", "min"])
        .reset_index()
    )
    fig_trend = go.Figure()
    fig_trend.add_trace(
        go.Scatter(
            x=lap_trend["lap_number"],
            y=lap_trend["mean"],
            mode="lines",
            name="Field Mean",
            line=dict(color=COLORS["amber"], width=2.0),
            hovertemplate="Lap %{x}<br>Mean: %{y:.3f}s<extra></extra>",
        )
    )
    fig_trend.add_trace(
        go.Scatter(
            x=lap_trend["lap_number"],
            y=lap_trend["median"],
            mode="lines",
            name="Field Median",
            line=dict(color=COLORS["cyan"], width=2.2),
            hovertemplate="Lap %{x}<br>Median: %{y:.3f}s<extra></extra>",
        )
    )
    fig_trend.add_trace(
        go.Scatter(
            x=lap_trend["lap_number"],
            y=lap_trend["min"],
            mode="lines",
            name="Fastest on Lap",
            line=dict(color=COLORS["green"], width=1.8, dash="dot"),
            hovertemplate="Lap %{x}<br>Fastest: %{y:.3f}s<extra></extra>",
        )
    )
    apply_dark_layout(
        fig_trend,
        title="Lap-by-Lap Pace Trend Across Valid Laps (fuel burn & tire wear effects)",
        xaxis_title="Lap Number",
        yaxis_title="Lap Time (s)",
        height=380,
        hovermode="x unified",
    )
    plotly_render(fig_trend, key="lap_trend_chart")

    # Explicit Outlier Investigation Callout
    if not outliers.empty:
        outlier_items = []
        for _, r in outliers.iterrows():
            outlier_items.append(
                f"{r['driver_code']} (#{int(r['driver_number'])}) Lap {int(r['lap_number'])}: "
                f"<strong>{r['lap_duration']:.3f}s</strong> "
                f"(S1: {r['duration_sector_1']:.3f}s, S2: {r['duration_sector_2']:.3f}s, S3: {r['duration_sector_3']:.3f}s)"
            )
        render_callout(
            "<strong>Outlier Investigation:</strong> The following valid non-pit-out lap(s) exceed "
            f"{OUTLIER_LAP_THRESHOLD_SEC:.0f}s:<br>• " + "<br>• ".join(outlier_items) + "<br>"
            "In particular, the <strong>161.860s lap</strong> is driven by an anomalous 83.300s Sector 1 "
            "and markedly inflates descriptive averages (especially SOFT compound &amp; SAR). "
            "Use the checkbox at the top to compare metrics with and without extreme outliers.",
            variant="warn",
        )
