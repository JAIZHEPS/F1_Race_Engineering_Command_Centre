"""Page 3: Speed Analysis — Max Verstappen telemetry (Bahrain GP 2024)."""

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
        title="Speed Analysis",
        subtitle=(
            f"{EVENT_INFO['telemetry_driver_name']} (#{EVENT_INFO['telemetry_driver_number']}) · "
            f"{EVENT_INFO['event_name']} car telemetry"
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

    # Controls
    render_section_heading("TELEMETRY CONTROLS")
    c1, c2 = st.columns([1.3, 1.0])
    with c1:
        window_mode = st.radio(
            "Telemetry Scope",
            options=["Full Recorded Session", "Moving Samples Only (speed > 0)"],
            horizontal=True,
            key="speed_scope",
        )
    with c2:
        resample_window = st.selectbox(
            "Time Aggregation Interval",
            options=["5s", "10s", "15s", "30s", "60s"],
            index=2,
            key="speed_resample",
            help="Averages speed over fixed time buckets to keep the full-session trace readable.",
        )

    view = df[df["speed"] > 0].copy() if "Moving" in window_mode else df.copy()
    if view.empty:
        st.warning("No telemetry rows match the selected filter.")
        return

    max_speed = float(view["speed"].max())
    avg_speed = float(view["speed"].mean())
    min_speed = float(view["speed"].min())
    max_rpm = int(view["rpm"].max())
    avg_rpm = int(view["rpm"].mean())
    total_samples = len(view)

    # Find timestamp of peak speed
    peak_row = view.loc[view["speed"].idxmax()]
    peak_time_str = peak_row["date"].strftime("%H:%M:%S UTC")

    render_section_heading("SPEED & ENGINE KPIs")
    render_kpi_row(
        [
            {
                "label": "MAXIMUM SPEED",
                "value": f"{max_speed:.0f} km/h",
                "sub": f"Recorded at {peak_time_str} (Gear {int(peak_row['n_gear'])})",
                "accent": COLORS["red"],
                "value_color": COLORS["red"],
            },
            {
                "label": "AVERAGE SPEED",
                "value": f"{avg_speed:.2f} km/h",
                "sub": f"Across {total_samples:,} samples",
                "accent": COLORS["cyan"],
            },
            {
                "label": "MINIMUM SPEED",
                "value": f"{min_speed:.0f} km/h",
                "sub": "Lowest speed in selected scope",
                "accent": COLORS["amber"],
            },
            {
                "label": "MAXIMUM RPM",
                "value": f"{max_rpm:,}",
                "sub": f"Mean RPM: {avg_rpm:,}",
                "accent": COLORS["green"],
            },
        ]
    )

    # Speed over time
    render_section_heading("SPEED OVER SESSION TIMELINE")
    indexed = view.set_index("date").sort_index()
    agg = indexed["speed"].resample(resample_window).agg(["mean", "max"]).dropna()

    fig_time = go.Figure()
    fig_time.add_trace(
        go.Scatter(
            x=agg.index,
            y=agg["max"],
            mode="lines",
            name=f"Peak Speed ({resample_window} max)",
            line=dict(color="rgba(0, 212, 255, 0.45)", width=1.2),
            hovertemplate="<b>Peak</b>: %{y:.1f} km/h<extra></extra>",
        )
    )
    fig_time.add_trace(
        go.Scatter(
            x=agg.index,
            y=agg["mean"],
            mode="lines",
            name=f"Average Speed ({resample_window} mean)",
            line=dict(color=COLORS["red"], width=2.2),
            fill="tozeroy",
            fillcolor="rgba(225, 6, 0, 0.09)",
            hovertemplate="<b>Avg</b>: %{y:.1f} km/h<extra></extra>",
        )
    )
    apply_dark_layout(
        fig_time,
        title=f"Verstappen Speed Trace — {resample_window} Aggregated Intervals",
        xaxis_title="Session Timestamp (UTC)",
        yaxis_title="Speed (km/h)",
        height=440,
        hovermode="x unified",
    )
    fig_time.update_yaxes(range=[0, 355])
    plotly_render(fig_time, key="speed_timeline_chart")

    # Speed Distribution
    render_section_heading("SPEED DISTRIBUTION")
    col_hist, col_rpm = st.columns([1.15, 1.0], gap="medium")

    with col_hist:
        fig_hist = go.Figure()
        fig_hist.add_trace(
            go.Histogram(
                x=view["speed"],
                nbinsx=40,
                marker=dict(color=COLORS["cyan"], line=dict(color=COLORS["bg"], width=0.6)),
                hovertemplate="Speed bin: %{x} km/h<br>Samples: %{y:,}<extra></extra>",
            )
        )
        fig_hist.add_vline(
            x=avg_speed,
            line_dash="dash",
            line_color=COLORS["red"],
            annotation_text=f"Mean: {avg_speed:.1f} km/h",
            annotation_position="top right",
            annotation_font=dict(color=COLORS["text"], size=11),
        )
        apply_dark_layout(
            fig_hist,
            title="Speed Histogram (Sample Frequency)",
            xaxis_title="Speed (km/h)",
            yaxis_title="Telemetry Samples",
            height=380,
            showlegend=False,
        )
        plotly_render(fig_hist, key="speed_histogram")

    with col_rpm:
        rpm_agg = indexed[["speed", "rpm"]].resample(resample_window).mean().dropna()
        fig_rpm = go.Figure()
        fig_rpm.add_trace(
            go.Scatter(
                x=rpm_agg["rpm"],
                y=rpm_agg["speed"],
                mode="markers",
                marker=dict(
                    size=6,
                    color=rpm_agg["speed"],
                    colorscale=[[0, COLORS["cyan"]], [0.5, COLORS["green"]], [1, COLORS["red"]]],
                    opacity=0.8,
                    showscale=False,
                ),
                hovertemplate="Avg RPM: %{x:,.0f}<br>Avg Speed: %{y:.1f} km/h<extra></extra>",
            )
        )
        apply_dark_layout(
            fig_rpm,
            title=f"Mean Speed vs Mean Engine RPM ({resample_window} bins)",
            xaxis_title="Engine RPM",
            yaxis_title="Speed (km/h)",
            height=380,
            showlegend=False,
        )
        plotly_render(fig_rpm, key="speed_vs_rpm")

    render_callout(
        "<strong>Telemetry Scope Note:</strong> The full recorded telemetry file spans "
        "<strong>14:03:43–16:39:15 UTC</strong> and includes pre-race stationary/grid samples "
        "(before the 15:03:42 UTC race start). This explains why the full-session average speed "
        "is lower than moving-only laps. Switch to <em>Moving Samples Only (speed &gt; 0)</em> "
        "above to inspect on-track pace separately. Telemetry is available for Max Verstappen only.",
        variant="info",
    )
