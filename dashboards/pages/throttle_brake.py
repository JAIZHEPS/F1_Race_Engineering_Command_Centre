"""Page 4: Throttle & Brake Analysis — Max Verstappen telemetry."""

import pandas as pd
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
        title="Throttle & Brake Analysis",
        subtitle=(
            f"{EVENT_INFO['telemetry_driver_name']} (#{EVENT_INFO['telemetry_driver_number']}) · "
            "Accelerator trace and recorded brake signal"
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

    render_section_heading("TELEMETRY CONTROLS")
    c1, c2 = st.columns([1.3, 1.0])
    with c1:
        scope = st.radio(
            "Telemetry Scope",
            options=["Full Recorded Session", "Moving Samples Only (speed > 0)"],
            horizontal=True,
            key="tb_scope",
        )
    with c2:
        resample_window = st.selectbox(
            "Time Aggregation Interval",
            options=["10s", "20s", "30s", "60s"],
            index=1,
            key="tb_resample",
        )

    view = df[df["speed"] > 0].copy() if "Moving" in scope else df.copy()
    if view.empty:
        st.warning("No telemetry rows match the selected filter.")
        return

    avg_throttle = float(view["throttle"].mean())
    full_throttle_samples = int((view["throttle"] == 100).sum())
    full_throttle_pct = full_throttle_samples / len(view) * 100
    brake_active_samples = int((view["brake"] > 0).sum())
    braking_freq = brake_active_samples / len(view) * 100
    unique_brake_vals = sorted(view["brake"].dropna().unique().tolist())

    render_section_heading("THROTTLE & BRAKING KPIs")
    render_kpi_row(
        [
            {
                "label": "AVERAGE THROTTLE",
                "value": f"{avg_throttle:.2f}%",
                "sub": f"Across {len(view):,} samples",
                "accent": COLORS["green"],
                "value_color": COLORS["green"],
            },
            {
                "label": "FULL THROTTLE SAMPLES",
                "value": f"{full_throttle_samples:,}",
                "sub": f"{full_throttle_pct:.2f}% at 100% throttle",
                "accent": COLORS["cyan"],
            },
            {
                "label": "BRAKE ACTIVE SAMPLES",
                "value": f"{brake_active_samples:,}",
                "sub": f"Recorded values: {unique_brake_vals}",
                "accent": COLORS["red"],
            },
            {
                "label": "BRAKING FREQUENCY",
                "value": f"{braking_freq:.2f}%",
                "sub": "Share of samples with brake > 0",
                "accent": COLORS["amber"],
            },
        ]
    )

    render_callout(
        "<strong>Important Signal Definition:</strong> In OpenF1 car telemetry, the "
        "<code>brake</code> channel is a <strong>recorded binary on/off brake signal</strong> "
        f"(observed values in this dataset: <code>{unique_brake_vals}</code>), "
        "<strong>not actual hydraulic brake line pressure (bar)</strong>. Therefore, braking "
        "charts reflect the percentage of samples within each time window where the brake switch "
        "was active, rather than braking force intensity.",
        variant="warn",
    )

    # Aggregated traces
    controls = (
        view.set_index("date")[["throttle", "brake"]]
        .sort_index()
        .resample(resample_window)
        .mean()
        .dropna()
    )

    render_section_heading("01 / THROTTLE INPUT OVER TIME")
    fig_thr = go.Figure()
    fig_thr.add_trace(
        go.Scatter(
            x=controls.index,
            y=controls["throttle"],
            mode="lines",
            name="Average Throttle (%)",
            line=dict(color=COLORS["green"], width=2.2),
            fill="tozeroy",
            fillcolor="rgba(0, 230, 118, 0.11)",
            hovertemplate="<b>Throttle</b>: %{y:.1f}%<extra></extra>",
        )
    )
    apply_dark_layout(
        fig_thr,
        title=f"Accelerator Input Throughout Session ({resample_window} averages)",
        xaxis_title="Session Timestamp (UTC)",
        yaxis_title="Throttle (%)",
        height=360,
        showlegend=False,
        hovermode="x unified",
    )
    fig_thr.update_yaxes(range=[0, 105])
    plotly_render(fig_thr, key="tb_throttle_chart")

    render_section_heading("02 / BRAKE SIGNAL OVER TIME")
    fig_brk = go.Figure()
    fig_brk.add_trace(
        go.Scatter(
            x=controls.index,
            y=controls["brake"],
            mode="lines",
            name="Brake Signal Active (%)",
            line=dict(color=COLORS["red"], width=2.2),
            fill="tozeroy",
            fillcolor="rgba(225, 6, 0, 0.11)",
            hovertemplate="<b>Brake Signal Active</b>: %{y:.1f}%<extra></extra>",
        )
    )
    apply_dark_layout(
        fig_brk,
        title=f"Recorded Brake Signal Activity ({resample_window} averages — binary switch, not pressure)",
        xaxis_title="Session Timestamp (UTC)",
        yaxis_title="Brake Active (%)",
        height=360,
        showlegend=False,
        hovermode="x unified",
    )
    fig_brk.update_yaxes(range=[0, 105])
    plotly_render(fig_brk, key="tb_brake_chart")

    # Throttle bucket breakdown
    render_section_heading("THROTTLE APPLICATION PROFILE")
    bins = [-1, 0, 25, 50, 75, 99, 100]
    labels = ["Off (0%)", "1–25%", "26–50%", "51–75%", "76–99%", "Full (100%)"]

    thr_bucket = pd.cut(view["throttle"], bins=bins, labels=labels).value_counts().reindex(labels, fill_value=0)
    fig_bucket = go.Figure(
        go.Bar(
            x=thr_bucket.index.astype(str),
            y=thr_bucket.values,
            marker_color=[COLORS["muted"], "#38BDF8", "#00D4FF", "#34D399", "#10B981", COLORS["green"]],
            text=[f"{v:,}" for v in thr_bucket.values],
            textposition="outside",
            hovertemplate="<b>%{x}</b><br>Samples: %{y:,}<extra></extra>",
        )
    )
    apply_dark_layout(
        fig_bucket,
        title="Sample Distribution Across Throttle Bands",
        xaxis_title="Throttle Range",
        yaxis_title="Telemetry Samples",
        height=360,
        showlegend=False,
    )
    fig_bucket.update_yaxes(rangemode="tozero")
    plotly_render(fig_bucket, key="tb_bucket_chart")
