"""Page 9: Tire Performance — HARD vs SOFT descriptive analysis, stints, and lap trends."""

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
from dashboards.config import COLORS, COMPOUND_COLORS, OUTLIER_LAP_THRESHOLD_SEC
from dashboards.data_loader import (
    load_driver_tire_performance,
    load_tire_compound_performance,
    load_tire_lap_performance,
    load_tire_stint_performance,
    show_missing_data_error,
)


def render() -> None:
    render_page_header(
        title="Tire Performance",
        subtitle="Descriptive compound analysis (HARD vs SOFT only), stint pace, and lap-number trends",
    )

    tire_comp = load_tire_compound_performance()
    tire_laps = load_tire_lap_performance()
    driver_tire = load_driver_tire_performance()
    stint_perf = load_tire_stint_performance()

    if tire_comp is None and tire_laps is None:
        show_missing_data_error(
            "Tire performance datasets",
            "data/processed/tire_lap_performance.csv",
        )
        return

    # Sensitivity toggle for the 161.86s outlier
    render_section_heading("ANALYSIS CONTROLS")
    exclude_outlier = st.checkbox(
        f"Exclude extreme outlier lap(s) > {OUTLIER_LAP_THRESHOLD_SEC:.0f}s (e.g., SAR Lap 10 · 161.860s on SOFT) for sensitivity view",
        value=False,
        key="tire_exclude_outlier",
    )

    if tire_laps is not None:
        active_laps = (
            tire_laps[tire_laps["lap_duration"] <= OUTLIER_LAP_THRESHOLD_SEC].copy()
            if exclude_outlier
            else tire_laps.copy()
        )
        if exclude_outlier:
            comp_df = (
                active_laps.groupby("compound", as_index=False)
                .agg(
                    average_lap_time=("lap_duration", "mean"),
                    fastest_lap=("lap_duration", "min"),
                    slowest_lap=("lap_duration", "max"),
                    total_laps=("lap_duration", "count"),
                    drivers=("driver_number", "nunique"),
                )
                .sort_values("average_lap_time")
            )
            drv_tire_df = (
                active_laps.groupby(["driver_number", "driver_code", "driver_name", "team", "compound"])[
                    "lap_duration"
                ]
                .mean()
                .unstack()
                .reset_index()
            )
            if "HARD" in drv_tire_df.columns and "SOFT" in drv_tire_df.columns:
                drv_tire_df["soft_minus_hard"] = drv_tire_df["SOFT"] - drv_tire_df["HARD"]
        else:
            comp_df = tire_comp.copy() if tire_comp is not None else None
            drv_tire_df = driver_tire.copy() if driver_tire is not None else None
    else:
        active_laps = None
        comp_df = tire_comp.copy() if tire_comp is not None else None
        drv_tire_df = driver_tire.copy() if driver_tire is not None else None

    # Compound KPIs
    render_section_heading("COMPOUND PERFORMANCE KPIs")
    if comp_df is not None and not comp_df.empty:
        hard_row = comp_df[comp_df["compound"] == "HARD"]
        soft_row = comp_df[comp_df["compound"] == "SOFT"]

        hard_avg = f"{float(hard_row['average_lap_time'].iloc[0]):.3f}s" if not hard_row.empty else "N/A"
        hard_fast = f"{float(hard_row['fastest_lap'].iloc[0]):.3f}s" if not hard_row.empty else "N/A"
        hard_laps = f"{int(hard_row['total_laps'].iloc[0]):,} laps" if not hard_row.empty else ""

        soft_avg = f"{float(soft_row['average_lap_time'].iloc[0]):.3f}s" if not soft_row.empty else "N/A"
        soft_fast = f"{float(soft_row['fastest_lap'].iloc[0]):.3f}s" if not soft_row.empty else "N/A"
        soft_laps = f"{int(soft_row['total_laps'].iloc[0]):,} laps" if not soft_row.empty else ""

        render_kpi_row(
            [
                {
                    "label": "HARD AVERAGE LAP",
                    "value": hard_avg,
                    "sub": hard_laps,
                    "accent": COMPOUND_COLORS["HARD"],
                },
                {
                    "label": "SOFT AVERAGE LAP",
                    "value": soft_avg,
                    "sub": soft_laps,
                    "accent": COMPOUND_COLORS["SOFT"],
                },
                {
                    "label": "FASTEST HARD LAP",
                    "value": hard_fast,
                    "sub": "Best single valid lap on HARD",
                    "accent": COLORS["cyan"],
                },
                {
                    "label": "FASTEST SOFT LAP",
                    "value": soft_fast,
                    "sub": "Best single valid lap on SOFT",
                    "accent": COLORS["green"],
                    "value_color": COLORS["green"],
                },
            ]
        )

    render_callout(
        "<strong>Critical Interpretation Caveats:</strong> "
        "(1) Only <strong>HARD</strong> and <strong>SOFT</strong> compounds appear in the collected "
        "2024 Bahrain GP stint records — <strong>no MEDIUM data exists</strong>. "
        "(2) Compound comparisons are <strong>descriptive, not controlled A/B tests</strong>: "
        "fuel load drops significantly over the race, track evolution changes, stint lengths differ, "
        "and many drivers used SOFT in opening (heavy-fuel) or closing (low-fuel) stints while running HARD mid-race. "
        "(3) Correlation does not prove causation. With the 161.860s outlier included, SOFT's raw average "
        "is noticeably skewed slower.",
        variant="warn",
    )

    # Compound summary bar + distribution donut
    render_section_heading("COMPOUND COMPARISON & TIRE DISTRIBUTION")
    col_l, col_r = st.columns([1.2, 0.9], gap="medium")

    if comp_df is not None and not comp_df.empty:
        with col_l:
            fig_comp = go.Figure()
            fig_comp.add_trace(
                go.Bar(
                    name="Average Lap",
                    x=comp_df["compound"],
                    y=comp_df["average_lap_time"],
                    marker_color=[COMPOUND_COLORS.get(c, COLORS["cyan"]) for c in comp_df["compound"]],
                    text=[f"{v:.3f}s" for v in comp_df["average_lap_time"]],
                    textposition="outside",
                )
            )
            fig_comp.add_trace(
                go.Bar(
                    name="Fastest Lap",
                    x=comp_df["compound"],
                    y=comp_df["fastest_lap"],
                    marker_color=COLORS["green"],
                    text=[f"{v:.3f}s" for v in comp_df["fastest_lap"]],
                    textposition="outside",
                )
            )
            apply_dark_layout(
                fig_comp,
                title="HARD vs SOFT — Average & Fastest Valid Lap Time",
                xaxis_title="Compound",
                yaxis_title="Lap Time (s)",
                height=380,
            )
            fig_comp.update_layout(barmode="group")
            fig_comp.update_yaxes(range=[85, float(comp_df["average_lap_time"].max()) + 4])
            plotly_render(fig_comp, key="tire_comp_bar")

        with col_r:
            fig_dist = go.Figure(
                go.Pie(
                    labels=comp_df["compound"],
                    values=comp_df["total_laps"],
                    hole=0.55,
                    marker=dict(
                        colors=[COMPOUND_COLORS.get(c, COLORS["cyan"]) for c in comp_df["compound"]],
                        line=dict(color=COLORS["bg"], width=2),
                    ),
                    textinfo="label+value+percent",
                    textfont=dict(size=12, color=COLORS["text"]),
                )
            )
            apply_dark_layout(
                fig_dist,
                title="Matched Lap Distribution by Compound",
                height=380,
                showlegend=False,
            )
            plotly_render(fig_dist, key="tire_comp_donut")

    # Driver-wise compound comparison
    render_section_heading("DRIVER-WISE HARD VS SOFT COMPARISON")
    if drv_tire_df is not None and {"HARD", "SOFT"}.issubset(drv_tire_df.columns):
        dt_plot = drv_tire_df.dropna(subset=["HARD", "SOFT"]).copy()
        dt_plot = dt_plot.sort_values("HARD", ascending=True)

        fig_dt = go.Figure()
        fig_dt.add_trace(
            go.Bar(
                name="HARD",
                x=dt_plot["driver_code"],
                y=dt_plot["HARD"],
                marker_color=COMPOUND_COLORS["HARD"],
                hovertemplate="<b>%{x}</b> · HARD Avg: %{y:.3f}s<extra></extra>",
            )
        )
        fig_dt.add_trace(
            go.Bar(
                name="SOFT",
                x=dt_plot["driver_code"],
                y=dt_plot["SOFT"],
                marker_color=COMPOUND_COLORS["SOFT"],
                hovertemplate="<b>%{x}</b> · SOFT Avg: %{y:.3f}s<extra></extra>",
            )
        )
        apply_dark_layout(
            fig_dt,
            title="Average Valid Lap Time per Driver — HARD vs SOFT",
            xaxis_title="Driver",
            yaxis_title="Average Lap Time (s)",
            height=430,
            hovermode="x unified",
        )
        fig_dt.update_layout(barmode="group")
        y_lo = max(85, float(dt_plot[["HARD", "SOFT"]].min().min()) - 1.5)
        y_hi = float(dt_plot[["HARD", "SOFT"]].max().max()) + 1.0
        fig_dt.update_yaxes(range=[y_lo, y_hi])
        plotly_render(fig_dt, key="tire_driver_grouped")

        if "soft_minus_hard" in dt_plot.columns:
            delta_df = dt_plot.sort_values("soft_minus_hard")
            fig_delta = go.Figure(
                go.Bar(
                    x=delta_df["driver_code"],
                    y=delta_df["soft_minus_hard"],
                    marker_color=[
                        COLORS["green"] if v < 0 else COLORS["red"]
                        for v in delta_df["soft_minus_hard"]
                    ],
                    hovertemplate="<b>%{x}</b> · SOFT − HARD: %{y:+.3f}s<extra></extra>",
                )
            )
            fig_delta.add_hline(y=0, line_color=COLORS["text_secondary"], line_width=1)
            apply_dark_layout(
                fig_delta,
                title="Descriptive Gap: SOFT minus HARD Average Lap Time (negative = faster on SOFT)",
                xaxis_title="Driver",
                yaxis_title="SOFT − HARD (s)",
                height=340,
                showlegend=False,
            )
            plotly_render(fig_delta, key="tire_delta_bar")

    # Tire performance across lap numbers
    render_section_heading("TIRE PERFORMANCE ACROSS LAP NUMBERS")
    if active_laps is not None and not active_laps.empty:
        lap_comp = (
            active_laps.groupby(["lap_number", "compound"], as_index=False)["lap_duration"]
            .agg(mean_lap="mean", median_lap="median", count="count")
            .sort_values("lap_number")
        )
        fig_lap_tire = go.Figure()
        for comp in sorted(lap_comp["compound"].unique()):
            sub = lap_comp[lap_comp["compound"] == comp]
            fig_lap_tire.add_trace(
                go.Scatter(
                    x=sub["lap_number"],
                    y=sub["mean_lap"],
                    mode="lines+markers",
                    name=f"{comp} (mean)",
                    line=dict(color=COMPOUND_COLORS.get(comp, COLORS["cyan"]), width=2.2),
                    marker=dict(size=5),
                    customdata=sub["count"],
                    hovertemplate=(
                        f"<b>{comp}</b> · Lap %{{x}}<br>"
                        "Mean Lap: %{y:.3f}s<br>"
                        "Sample Drivers: %{customdata}<extra></extra>"
                    ),
                )
            )
        apply_dark_layout(
            fig_lap_tire,
            title="Mean Valid Lap Time by Compound Across Race Laps (fuel load decreases rightward)",
            xaxis_title="Lap Number",
            yaxis_title="Mean Lap Time (s)",
            height=420,
            hovermode="x unified",
        )
        plotly_render(fig_lap_tire, key="tire_lap_progression")

    # Stint-wise lap performance
    render_section_heading("STINT-WISE TIRE PERFORMANCE")
    if active_laps is not None and stint_perf is not None:
        all_drivers = sorted(active_laps["driver_label"].unique().tolist())
        default_pick = [d for d in all_drivers if d.startswith(("VER", "PER", "SAI", "LEC"))][:4]
        selected_drv = st.multiselect(
            "Select Drivers to Inspect Stint Pace",
            options=all_drivers,
            default=default_pick or all_drivers[:3],
            key="tire_stint_drivers",
        )
        if selected_drv:
            stint_sub = stint_perf[stint_perf["driver_label"].isin(selected_drv)].copy()
            stint_sub["stint_tag"] = (
                stint_sub["driver_code"]
                + " · S"
                + stint_sub["stint_number"].astype(int).astype(str)
                + " ("
                + stint_sub["compound"]
                + ")"
            )
            fig_stint = go.Figure(
                go.Bar(
                    x=stint_sub["stint_tag"],
                    y=stint_sub["average_lap_time"],
                    marker_color=[COMPOUND_COLORS.get(c, COLORS["cyan"]) for c in stint_sub["compound"]],
                    text=[f"{v:.2f}s" for v in stint_sub["average_lap_time"]],
                    textposition="outside",
                    customdata=stint_sub[["fastest_lap", "slowest_lap", "total_laps"]],
                    hovertemplate=(
                        "<b>%{x}</b><br>"
                        "Avg Lap: %{y:.3f}s<br>"
                        "Fastest: %{customdata[0]:.3f}s<br>"
                        "Slowest: %{customdata[1]:.3f}s<br>"
                        "Valid Laps: %{customdata[2]}<extra></extra>"
                    ),
                )
            )
            apply_dark_layout(
                fig_stint,
                title="Stint-Level Average Lap Time (Selected Drivers — Raw Precomputed Table)",
                xaxis_title="Driver · Stint (Compound)",
                yaxis_title="Average Lap Time (s)",
                height=390,
                showlegend=False,
            )
            fig_stint.update_yaxes(
                range=[
                    max(85, float(stint_sub["average_lap_time"].min()) - 2.0),
                    float(stint_sub["average_lap_time"].max()) + 2.5,
                ]
            )
            plotly_render(fig_stint, key="tire_stint_bar")

        with st.expander("View Complete Stint Performance Table (63 stints)"):
            st.dataframe(
                stint_perf[
                    [
                        "driver_code",
                        "driver_number",
                        "stint_number",
                        "compound",
                        "average_lap_time",
                        "fastest_lap",
                        "slowest_lap",
                        "total_laps",
                    ]
                ].rename(
                    columns={
                        "driver_code": "Code",
                        "driver_number": "No.",
                        "stint_number": "Stint",
                        "compound": "Compound",
                        "average_lap_time": "Avg Lap (s)",
                        "fastest_lap": "Fastest (s)",
                        "slowest_lap": "Slowest (s)",
                        "total_laps": "Valid Laps",
                    }
                ),
                width="stretch",
                hide_index=True,
                column_config={
                    "Avg Lap (s)": st.column_config.NumberColumn(format="%.3f"),
                    "Fastest (s)": st.column_config.NumberColumn(format="%.3f"),
                    "Slowest (s)": st.column_config.NumberColumn(format="%.3f"),
                },
            )
