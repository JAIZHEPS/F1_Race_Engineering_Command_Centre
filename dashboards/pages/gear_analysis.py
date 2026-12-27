"""Page 5: Gear Analysis — Max Verstappen gearbox telemetry."""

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
from dashboards.config import COLORS, EVENT_INFO
from dashboards.data_loader import load_telemetry, show_missing_data_error


def render() -> None:
    render_page_header(
        title="Gear Analysis",
        subtitle=(
            f"{EVENT_INFO['telemetry_driver_name']} (#{EVENT_INFO['telemetry_driver_number']}) · "
            "Gearbox position distribution (numbered gears 1–8)"
        ),
        badge="TELEMETRY · CAR #1 VER",
    )

    df = load_telemetry()
    if df is None or len(df) == 0:
        show_missing_data_error(
            "Verstappen telemetry dataset",
            "data/processed/verstappen_2024_bahrain_telemetry_cleaned.csv",
        )
        return

    gear_counts = df["n_gear"].value_counts().sort_index()
    numbered_gears = gear_counts[(gear_counts.index >= 1) & (gear_counts.index <= 8)]
    zero_gear_samples = int((df["n_gear"] == 0).sum())
    total_records = len(df)
    total_numbered = int(numbered_gears.sum())

    max_gear = int(numbered_gears.index.max()) if len(numbered_gears) > 0 else 0
    most_used_gear = int(numbered_gears.idxmax()) if len(numbered_gears) > 0 else 0
    most_used_count = int(numbered_gears.max()) if len(numbered_gears) > 0 else 0

    render_section_heading("GEARBOX SUMMARY KPIs")
    render_kpi_row(
        [
            {
                "label": "MAXIMUM GEAR",
                "value": f"Gear {max_gear}",
                "sub": "8-speed forward gearbox",
                "accent": COLORS["red"],
            },
            {
                "label": "MOST RECORDED GEAR",
                "value": f"Gear {most_used_gear}",
                "sub": f"{most_used_count:,} samples ({most_used_count / total_numbered * 100:.1f}% of 1–8)",
                "accent": COLORS["green"],
                "value_color": COLORS["green"],
            },
            {
                "label": "NEUTRAL / GEAR 0 SAMPLES",
                "value": f"{zero_gear_samples:,}",
                "sub": f"{zero_gear_samples / total_records * 100:.1f}% of all records (excluded below)",
                "accent": COLORS["amber"],
            },
            {
                "label": "NUMBERED GEAR SAMPLES",
                "value": f"{total_numbered:,}",
                "sub": f"Out of {total_records:,} total telemetry samples",
                "accent": COLORS["cyan"],
            },
        ]
    )

    render_callout(
        "<strong>Methodological Notes:</strong> "
        "<strong>Neutral gear (Gear 0)</strong> is excluded from the numbered gear comparison charts "
        "so that stationary pre-race grid/garage samples do not distort on-track ratios; it accounts for "
        f"<strong>{zero_gear_samples:,} samples</strong> ({zero_gear_samples / total_records * 100:.2f}% "
        "of all recorded rows). Additionally, OpenF1 telemetry is sampled asynchronously — "
        "<strong>sample counts do not equal exact time spent in a gear.</strong>",
        variant="warn",
    )

    # Primary Gear Distribution Bar Chart
    render_section_heading("NUMBERED GEAR DISTRIBUTION (GEARS 1–8)")
    gear_labels = [f"Gear {int(g)}" for g in numbered_gears.index]
    gear_shares = [c / total_numbered * 100 for c in numbered_gears.values]
    bar_colors = [
        COLORS["green"] if int(g) == most_used_gear else (COLORS["red"] if int(g) >= 7 else "#475569")
        for g in numbered_gears.index
    ]

    fig_bar = go.Figure()
    fig_bar.add_trace(
        go.Bar(
            x=gear_labels,
            y=numbered_gears.values,
            marker=dict(color=bar_colors, line=dict(width=0)),
            text=[f"{int(v):,}<br>({s:.1f}%)" for v, s in zip(numbered_gears.values, gear_shares)],
            textposition="outside",
            hovertemplate="<b>%{x}</b><br>Samples: %{y:,}<extra></extra>",
        )
    )
    apply_dark_layout(
        fig_bar,
        title="Recorded Telemetry Samples by Numbered Gear (Neutral Excluded)",
        xaxis_title="Gear Position",
        yaxis_title="Telemetry Sample Count",
        height=440,
        showlegend=False,
    )
    fig_bar.update_yaxes(range=[0, float(numbered_gears.max()) * 1.2])
    plotly_render(fig_bar, key="gear_distribution_bar")

    # Secondary views: Avg Speed per Gear + Gear Trace Over Time
    render_section_heading("SPEED ENVELOPE BY GEAR & TIMELINE")
    col_l, col_r = st.columns([1.0, 1.2], gap="medium")

    with col_l:
        gear_df = df[(df["n_gear"] >= 1) & (df["n_gear"] <= 8)].copy()
        gear_stats = (
            gear_df.groupby("n_gear")
            .agg(
                samples=("speed", "count"),
                avg_speed=("speed", "mean"),
                max_speed=("speed", "max"),
                avg_rpm=("rpm", "mean"),
            )
            .reset_index()
        )
        gear_stats["share_pct"] = gear_stats["samples"] / total_numbered * 100

        fig_spd = go.Figure()
        fig_spd.add_trace(
            go.Bar(
                name="Average Speed",
                x=[f"G{int(g)}" for g in gear_stats["n_gear"]],
                y=gear_stats["avg_speed"],
                marker_color=COLORS["cyan"],
                hovertemplate="<b>%{x}</b><br>Avg Speed: %{y:.1f} km/h<extra></extra>",
            )
        )
        fig_spd.add_trace(
            go.Scatter(
                name="Peak Speed",
                x=[f"G{int(g)}" for g in gear_stats["n_gear"]],
                y=gear_stats["max_speed"],
                mode="lines+markers",
                line=dict(color=COLORS["red"], width=2.2),
                marker=dict(size=7, color=COLORS["red"]),
                hovertemplate="<b>%{x}</b><br>Peak Speed: %{y:.0f} km/h<extra></extra>",
            )
        )
        apply_dark_layout(
            fig_spd,
            title="Average & Peak Speed per Gear",
            xaxis_title="Gear",
            yaxis_title="Speed (km/h)",
            height=380,
            hovermode="x unified",
        )
        plotly_render(fig_spd, key="gear_speed_envelope")

    with col_r:
        gear_time = (
            gear_df.set_index("date")["n_gear"]
            .sort_index()
            .resample("30s")
            .mean()
            .dropna()
        )
        fig_time = go.Figure(
            go.Scatter(
                x=gear_time.index,
                y=gear_time.values,
                mode="lines",
                line=dict(color=COLORS["green"], width=2.0),
                hovertemplate="Mean Gear: %{y:.2f}<extra></extra>",
            )
        )
        apply_dark_layout(
            fig_time,
            title="Mean Active Gear Position Over Session (30s bins)",
            xaxis_title="Session Timestamp (UTC)",
            yaxis_title="Mean Gear (1–8)",
            height=380,
            showlegend=False,
        )
        fig_time.update_yaxes(range=[0.5, 8.5], dtick=1)
        plotly_render(fig_time, key="gear_timeline")

    render_section_heading("GEAR STATISTICS TABLE")
    display_stats = gear_stats.rename(
        columns={
            "n_gear": "Gear",
            "samples": "Sample Count",
            "share_pct": "Share of 1–8 (%)",
            "avg_speed": "Avg Speed (km/h)",
            "max_speed": "Max Speed (km/h)",
            "avg_rpm": "Avg RPM",
        }
    )
    st.dataframe(
        display_stats,
        width="stretch",
        hide_index=True,
        column_config={
            "Sample Count": st.column_config.NumberColumn(format="%d"),
            "Share of 1–8 (%)": st.column_config.NumberColumn(format="%.2f%%"),
            "Avg Speed (km/h)": st.column_config.NumberColumn(format="%.1f"),
            "Max Speed (km/h)": st.column_config.NumberColumn(format="%d"),
            "Avg RPM": st.column_config.NumberColumn(format="%.0f"),
        },
    )
