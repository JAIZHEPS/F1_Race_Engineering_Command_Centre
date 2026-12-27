"""Page 1: Overview — 2024 Bahrain Grand Prix Race Summary."""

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
from dashboards.config import COLORS, COMPOUND_COLORS, DRIVER_COLORS, EVENT_INFO
from dashboards.data_loader import (
    format_lap_time,
    load_driver_lap_performance,
    load_laps,
    load_stints,
    load_telemetry,
    load_tire_compound_performance,
    load_valid_laps,
    show_missing_data_error,
)


def render() -> None:
    render_page_header(
        title=EVENT_INFO["event_name"],
        subtitle=(
            f"{EVENT_INFO['circuit']} · {EVENT_INFO['location']} · "
            f"{EVENT_INFO['session']} Session · {EVENT_INFO['date']}"
        ),
        badge=f"OPENF1 · KEY {EVENT_INFO['session_key']}",
    )

    laps = load_laps()
    valid_laps = load_valid_laps()
    driver_perf = load_driver_lap_performance()
    telemetry = load_telemetry()
    tire_comp = load_tire_compound_performance()
    stints = load_stints()

    if laps is None and driver_perf is None:
        show_missing_data_error(
            "Lap and Driver Performance data",
            "data/processed/bahrain_2024_laps_cleaned.csv",
        )
        return

    # Dynamic metrics read directly from the loaded datasets
    total_drivers = (
        int(driver_perf["driver_number"].nunique())
        if driver_perf is not None
        else int(laps["driver_number"].nunique())
    )
    total_laps = len(laps) if laps is not None else 0
    total_valid_laps = len(valid_laps) if valid_laps is not None else 0
    total_telemetry = len(telemetry) if telemetry is not None else 0

    if valid_laps is not None and len(valid_laps) > 0:
        fastest_row = valid_laps.loc[valid_laps["lap_duration"].idxmin()]
        fastest_lap_val = float(fastest_row["lap_duration"])
        fastest_driver_label = f"{fastest_row['driver_code']} (#{int(fastest_row['driver_number'])})"
        fastest_driver_sub = f"{fastest_row['driver_name']} · Lap {int(fastest_row['lap_number'])}"
    elif driver_perf is not None and len(driver_perf) > 0:
        fastest_row = driver_perf.loc[driver_perf["fastest_lap"].idxmin()]
        fastest_lap_val = float(fastest_row["fastest_lap"])
        fastest_driver_label = f"{fastest_row['driver_code']} (#{int(fastest_row['driver_number'])})"
        fastest_driver_sub = str(fastest_row["driver_name"])
    else:
        fastest_lap_val = None
        fastest_driver_label = "N/A"
        fastest_driver_sub = ""

    compounds_list = (
        sorted(tire_comp["compound"].dropna().astype(str).unique().tolist())
        if tire_comp is not None and len(tire_comp) > 0
        else []
    )
    compounds_str = " / ".join(compounds_list) if compounds_list else "Unavailable"
    stint_count = len(stints) if stints is not None else 0

    # Session Metadata & Core KPIs
    render_section_heading("EVENT SNAPSHOT & KEY METRICS")
    render_kpi_row(
        [
            {
                "label": "TOTAL DRIVERS",
                "value": f"{total_drivers}",
                "sub": f"{EVENT_INFO['session']} classification field",
                "accent": COLORS["cyan"],
            },
            {
                "label": "TOTAL LAP RECORDS",
                "value": f"{total_laps:,}",
                "sub": f"{total_valid_laps:,} valid non-pit-out laps",
                "accent": COLORS["green"],
            },
            {
                "label": "TELEMETRY SAMPLES",
                "value": f"{total_telemetry:,}",
                "sub": f"{EVENT_INFO['telemetry_driver_name']} ({EVENT_INFO['telemetry_driver_code']})",
                "accent": COLORS["purple"],
            },
            {
                "label": "FASTEST RECORDED LAP",
                "value": f"{fastest_lap_val:.3f}s" if fastest_lap_val else "N/A",
                "sub": f"{format_lap_time(fastest_lap_val)} · {fastest_driver_label}"
                if fastest_lap_val
                else "Unavailable",
                "accent": COLORS["red"],
                "value_color": COLORS["green"],
            },
        ]
    )

    st.markdown("<div style='height:0.65rem;'></div>", unsafe_allow_html=True)

    render_kpi_row(
        [
            {
                "label": "FASTEST DRIVER",
                "value": fastest_driver_label,
                "sub": fastest_driver_sub,
                "accent": COLORS["red"],
            },
            {
                "label": "TIRE COMPOUNDS AVAILABLE",
                "value": compounds_str,
                "sub": f"{stint_count} total stints logged (no MEDIUM in dataset)",
                "accent": COLORS["amber"],
            },
            {
                "label": "CIRCUIT",
                "value": "Sakhir",
                "sub": EVENT_INFO["circuit"],
                "accent": COLORS["cyan"],
            },
            {
                "label": "SESSION DETAILS",
                "value": EVENT_INFO["session"],
                "sub": f"{EVENT_INFO['event_name']} · Key {EVENT_INFO['session_key']}",
                "accent": COLORS["green"],
            },
        ]
    )

    # Overview Charts
    render_section_heading("DRIVER PERFORMANCE OVERVIEW")
    if driver_perf is not None and len(driver_perf) > 0:
        dp_sorted = driver_perf.sort_values("average_lap", ascending=True).copy()
        bar_colors = [DRIVER_COLORS.get(c, COLORS["cyan"]) for c in dp_sorted["driver_code"]]

        fig_drv = go.Figure()
        fig_drv.add_trace(
            go.Bar(
                x=dp_sorted["driver_code"],
                y=dp_sorted["average_lap"],
                name="Average Lap",
                marker=dict(color=bar_colors, line=dict(width=0)),
                customdata=dp_sorted[["driver_name", "team", "fastest_lap", "total_laps"]],
                hovertemplate=(
                    "<b>%{x} — %{customdata[0]}</b><br>"
                    "Team: %{customdata[1]}<br>"
                    "Average Lap: %{y:.3f}s<br>"
                    "Fastest Lap: %{customdata[2]:.3f}s<br>"
                    "Valid Laps: %{customdata[3]}<extra></extra>"
                ),
            )
        )
        y_min = max(85, float(dp_sorted["average_lap"].min()) - 1.5)
        y_max = float(dp_sorted["average_lap"].max()) + 1.2
        apply_dark_layout(
            fig_drv,
            title="Average Valid Lap Time by Driver (seconds — lower is faster)",
            xaxis_title="Driver",
            yaxis_title="Average Lap Time (s)",
            height=420,
            showlegend=False,
        )
        fig_drv.update_yaxes(range=[y_min, y_max])
        plotly_render(fig_drv, key="overview_driver_avg")
    else:
        st.info("Driver performance summary CSV is unavailable.")

    render_section_heading("TIRE COMPOUND DISTRIBUTION & RACE PACE SNAPSHOT")
    col_left, col_right = st.columns([1.05, 1.0], gap="medium")

    with col_left:
        if tire_comp is not None and len(tire_comp) > 0:
            tc = tire_comp.copy()
            donut_colors = [COMPOUND_COLORS.get(c, COLORS["cyan"]) for c in tc["compound"]]
            fig_tire = go.Figure(
                data=[
                    go.Pie(
                        labels=tc["compound"],
                        values=tc["total_laps"],
                        hole=0.58,
                        marker=dict(colors=donut_colors, line=dict(color=COLORS["bg"], width=2)),
                        textinfo="label+percent",
                        textfont=dict(size=13, color=COLORS["text"]),
                        hovertemplate=(
                            "<b>%{label}</b><br>"
                            "Matched Laps: %{value:,}<br>"
                            "Share: %{percent}<extra></extra>"
                        ),
                    )
                ]
            )
            apply_dark_layout(
                fig_tire,
                title="Matched Valid Laps by Tire Compound",
                height=360,
                showlegend=True,
            )
            fig_tire.update_layout(
                legend=dict(orientation="h", yanchor="bottom", y=-0.12, xanchor="center", x=0.5),
                annotations=[
                    dict(
                        text=f"<b>{int(tc['total_laps'].sum()):,}</b><br>LAPS",
                        x=0.5,
                        y=0.5,
                        font=dict(size=15, color=COLORS["text"]),
                        showarrow=False,
                    )
                ],
            )
            plotly_render(fig_tire, key="overview_tire_donut")
        else:
            st.info("Tire compound summary CSV is unavailable.")

    with col_right:
        if tire_comp is not None and len(tire_comp) > 0:
            tc = tire_comp.sort_values("average_lap_time").copy()
            fig_tc_bar = go.Figure()
            fig_tc_bar.add_trace(
                go.Bar(
                    name="Average Lap",
                    x=tc["compound"],
                    y=tc["average_lap_time"],
                    marker_color=[COMPOUND_COLORS.get(c, COLORS["cyan"]) for c in tc["compound"]],
                    text=[f"{v:.3f}s" for v in tc["average_lap_time"]],
                    textposition="outside",
                    hovertemplate="<b>%{x}</b><br>Average Lap: %{y:.3f}s<extra></extra>",
                )
            )
            fig_tc_bar.add_trace(
                go.Bar(
                    name="Fastest Lap",
                    x=tc["compound"],
                    y=tc["fastest_lap"],
                    marker_color=COLORS["green"],
                    text=[f"{v:.3f}s" for v in tc["fastest_lap"]],
                    textposition="outside",
                    hovertemplate="<b>%{x}</b><br>Fastest Lap: %{y:.3f}s<extra></extra>",
                )
            )
            apply_dark_layout(
                fig_tc_bar,
                title="Compound Pace Summary (Descriptive — Includes Outlier)",
                xaxis_title="Tire Compound",
                yaxis_title="Lap Time (s)",
                height=360,
                showlegend=True,
            )
            fig_tc_bar.update_layout(barmode="group")
            fig_tc_bar.update_yaxes(range=[85, max(104, float(tc["average_lap_time"].max()) + 4)])
            plotly_render(fig_tc_bar, key="overview_tire_pace")
        else:
            st.info("Tire compound summary CSV is unavailable.")

    render_callout(
        "<strong>Dataset Scope &amp; Analytical Caveats:</strong> "
        "All metrics reflect historical OpenF1 API data for the 2024 Bahrain Grand Prix Race "
        f"(session key {EVENT_INFO['session_key']}). Car-level telemetry is available only for "
        f"<strong>{EVENT_INFO['telemetry_driver_name']} (#{EVENT_INFO['telemetry_driver_number']})</strong>. "
        "Only <strong>HARD</strong> and <strong>SOFT</strong> compounds appear in the collected stint records — "
        "no MEDIUM compound data is present or fabricated. Valid lap averages include a notable "
        "<strong>161.860s outlier</strong> (Driver #2 SAR, Lap 10, SOFT), which can be toggled off on the "
        "Lap Time and Tire Performance pages for sensitivity inspection.",
        variant="warn",
    )
