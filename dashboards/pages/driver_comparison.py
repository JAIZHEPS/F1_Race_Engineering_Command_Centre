"""Page 11: Driver Comparison — Interactive head-to-head comparison for 2+ drivers."""

import plotly.graph_objects as go
import streamlit as st

from dashboards.charts import apply_dark_layout
from dashboards.components import (
    plotly_render,
    render_callout,
    render_page_header,
    render_section_heading,
)
from dashboards.config import COLORS, COMPOUND_COLORS, DRIVER_COLORS, EVENT_INFO
from dashboards.data_loader import (
    load_driver_lap_performance,
    load_driver_sector_performance,
    load_driver_tire_performance,
    load_telemetry,
    load_valid_laps,
    show_missing_data_error,
)


def render() -> None:
    render_page_header(
        title="Driver Comparison",
        subtitle="Select two or more drivers to compare pace, sectors, tire performance, lap traces, and available telemetry",
    )

    drv_perf = load_driver_lap_performance()
    sectors = load_driver_sector_performance()
    drv_tire = load_driver_tire_performance()
    valid_laps = load_valid_laps()
    telemetry = load_telemetry()

    if drv_perf is None or len(drv_perf) == 0:
        show_missing_data_error(
            "Driver performance data",
            "data/processed/driver_lap_performance.csv",
        )
        return

    render_section_heading("SELECT DRIVERS TO COMPARE")
    sorted_drivers = drv_perf.sort_values("average_lap").reset_index(drop=True)
    options = sorted_drivers["driver_label"].tolist()
    defaults = [opt for opt in options if opt.startswith(("VER", "PER", "SAI", "LEC"))][:3]
    selected_labels = st.multiselect(
        "Choose at least 2 drivers",
        options=options,
        default=defaults if len(defaults) >= 2 else options[:2],
        key="cmp_selected_drivers",
    )

    if len(selected_labels) < 2:
        st.warning("Please select **at least 2 drivers** to enable head-to-head comparison.")
        return

    sel_perf = sorted_drivers[sorted_drivers["driver_label"].isin(selected_labels)].copy()
    sel_codes = sel_perf["driver_code"].tolist()
    sel_nums = sel_perf["driver_number"].astype(int).tolist()

    # Side-by-side summary table
    render_section_heading("HEAD-TO-HEAD SUMMARY METRICS")
    cols_to_show = ["driver_code", "driver_name", "team", "average_lap", "fastest_lap"]
    if "slowest_lap" in sel_perf.columns:
        cols_to_show.append("slowest_lap")
    cols_to_show.append("total_laps")
    summary_df = sel_perf[cols_to_show].copy()
    summary_df["Gap to Best Avg (s)"] = summary_df["average_lap"] - summary_df["average_lap"].min()
    summary_df = summary_df.rename(
        columns={
            "driver_code": "Code",
            "driver_name": "Driver",
            "team": "Team",
            "average_lap": "Avg Lap (s)",
            "fastest_lap": "Fastest Lap (s)",
            "slowest_lap": "Slowest Lap (s)",
            "total_laps": "Valid Laps",
        }
    )
    st.dataframe(
        summary_df,
        width="stretch",
        hide_index=True,
        column_config={
            "Avg Lap (s)": st.column_config.NumberColumn(format="%.3f"),
            "Fastest Lap (s)": st.column_config.NumberColumn(format="%.3f"),
            "Slowest Lap (s)": st.column_config.NumberColumn(format="%.3f"),
            "Gap to Best Avg (s)": st.column_config.NumberColumn(format="+%.3f"),
        },
    )

    # Lap Time Comparison Bars
    render_section_heading("AVERAGE & FASTEST LAP COMPARISON")
    fig_lap = go.Figure()
    fig_lap.add_trace(
        go.Bar(
            name="Average Lap",
            x=sel_perf["driver_code"],
            y=sel_perf["average_lap"],
            marker_color=COLORS["cyan"],
            text=[f"{v:.3f}s" for v in sel_perf["average_lap"]],
            textposition="outside",
        )
    )
    fig_lap.add_trace(
        go.Bar(
            name="Fastest Lap",
            x=sel_perf["driver_code"],
            y=sel_perf["fastest_lap"],
            marker_color=COLORS["green"],
            text=[f"{v:.3f}s" for v in sel_perf["fastest_lap"]],
            textposition="outside",
        )
    )
    apply_dark_layout(
        fig_lap,
        title="Average vs Fastest Valid Lap Time",
        xaxis_title="Driver",
        yaxis_title="Lap Time (s)",
        height=390,
        hovermode="x unified",
    )
    fig_lap.update_layout(barmode="group")
    y_lo = max(85, float(sel_perf["fastest_lap"].min()) - 1.5)
    y_hi = float(sel_perf["average_lap"].max()) + 2.0
    fig_lap.update_yaxes(range=[y_lo, y_hi])
    plotly_render(fig_lap, key="cmp_lap_bar")

    # Lap-by-lap pace trace
    if valid_laps is not None:
        render_section_heading("LAP-BY-LAP PACE TRACE")
        hide_outliers = st.checkbox(
            "Clip extreme outlier laps (> 110s) for cleaner trace scale",
            value=True,
            key="cmp_clip_outliers",
        )
        fig_trace = go.Figure()
        for _, r in sel_perf.iterrows():
            dnum = int(r["driver_number"])
            dcode = r["driver_code"]
            dlaps = valid_laps[valid_laps["driver_number"] == dnum].sort_values("lap_number")
            if hide_outliers:
                dlaps = dlaps[dlaps["lap_duration"] <= 110]
            fig_trace.add_trace(
                go.Scatter(
                    x=dlaps["lap_number"],
                    y=dlaps["lap_duration"],
                    mode="lines+markers",
                    name=f"{dcode} ({r['team']})",
                    line=dict(color=DRIVER_COLORS.get(dcode, COLORS["cyan"]), width=2.0),
                    marker=dict(size=4),
                    hovertemplate=f"<b>{dcode}</b> · Lap %{{x}}<br>Lap Time: %{{y:.3f}}s<extra></extra>",
                )
            )
        apply_dark_layout(
            fig_trace,
            title="Valid Race Lap Time Progression",
            xaxis_title="Lap Number",
            yaxis_title="Lap Time (s)",
            height=410,
            hovermode="x unified",
        )
        plotly_render(fig_trace, key="cmp_lap_trace")

    # Sector & Tire comparison side by side
    render_section_heading("SECTOR & TIRE COMPOUND COMPARISON")
    col_l, col_r = st.columns([1.05, 1.0], gap="medium")

    with col_l:
        if sectors is not None:
            sec_sub = sectors[sectors["driver_number"].astype(int).isin(sel_nums)].copy()
            sec_sub["order"] = sec_sub["driver_code"].apply(lambda c: sel_codes.index(c))
            sec_sub = sec_sub.sort_values("order")
            fig_sec = go.Figure()
            for col, label, color in [
                ("duration_sector_1", "Sector 1", COLORS["green"]),
                ("duration_sector_2", "Sector 2", COLORS["cyan"]),
                ("duration_sector_3", "Sector 3", COLORS["amber"]),
            ]:
                fig_sec.add_trace(
                    go.Bar(
                        name=label,
                        x=sec_sub["driver_code"],
                        y=sec_sub[col],
                        marker_color=color,
                        text=[f"{v:.2f}s" for v in sec_sub[col]],
                        textposition="outside",
                    )
                )
            apply_dark_layout(
                fig_sec,
                title="Average Sector Times Comparison",
                xaxis_title="Driver",
                yaxis_title="Average Time (s)",
                height=390,
                hovermode="x unified",
            )
            fig_sec.update_layout(barmode="group")
            plotly_render(fig_sec, key="cmp_sector_bar")
        else:
            st.info("Sector dataset unavailable.")

    with col_r:
        if drv_tire is not None and {"HARD", "SOFT"}.issubset(drv_tire.columns):
            t_sub = drv_tire[drv_tire["driver_number"].astype(int).isin(sel_nums)].copy()
            t_sub["order"] = t_sub["driver_code"].apply(lambda c: sel_codes.index(c))
            t_sub = t_sub.sort_values("order")
            fig_tire = go.Figure()
            for comp in ("HARD", "SOFT"):
                fig_tire.add_trace(
                    go.Bar(
                        name=comp,
                        x=t_sub["driver_code"],
                        y=t_sub[comp],
                        marker_color=COMPOUND_COLORS[comp],
                        text=[f"{v:.2f}s" if v == v else "N/A" for v in t_sub[comp]],
                        textposition="outside",
                    )
                )
            apply_dark_layout(
                fig_tire,
                title="Average Lap Time by Compound (Descriptive)",
                xaxis_title="Driver",
                yaxis_title="Average Lap Time (s)",
                height=390,
                hovermode="x unified",
            )
            fig_tire.update_layout(barmode="group")
            valid_vals = t_sub[["HARD", "SOFT"]].dropna().values.flatten()
            if len(valid_vals) > 0:
                fig_tire.update_yaxes(range=[max(85, float(valid_vals.min()) - 2.0), float(valid_vals.max()) + 2.5])
            plotly_render(fig_tire, key="cmp_tire_bar")
        else:
            st.info("Driver tire comparison dataset unavailable.")

    # Speed-trap telemetry available for ALL drivers from lap records + note about full car telemetry
    render_section_heading("AVAILABLE SPEED & TELEMETRY COMPARISON")
    if valid_laps is not None and {"i1_speed", "i2_speed", "st_speed"}.issubset(valid_laps.columns):
        st_sub = (
            valid_laps[valid_laps["driver_number"].astype(int).isin(sel_nums)]
            .groupby(["driver_code", "driver_number"], as_index=False)
            .agg(
                i1_mean=("i1_speed", "mean"),
                i2_mean=("i2_speed", "mean"),
                st_mean=("st_speed", "mean"),
                st_max=("st_speed", "max"),
            )
        )
        st_sub["order"] = st_sub["driver_code"].apply(lambda c: sel_codes.index(c))
        st_sub = st_sub.sort_values("order")

        fig_trap = go.Figure()
        for col, label, color in [
            ("i1_mean", "Intermediate 1 (avg)", COLORS["cyan"]),
            ("i2_mean", "Intermediate 2 (avg)", COLORS["green"]),
            ("st_mean", "Speed Trap (avg)", COLORS["amber"]),
            ("st_max", "Speed Trap (max)", COLORS["red"]),
        ]:
            fig_trap.add_trace(
                go.Bar(
                    name=label,
                    x=st_sub["driver_code"],
                    y=st_sub[col],
                    marker_color=color,
                    hovertemplate=f"<b>%{{x}}</b> · {label}: %{{y:.1f}} km/h<extra></extra>",
                )
            )
        apply_dark_layout(
            fig_trap,
            title="Lap-Record Speed Trap Telemetry (All Drivers Available)",
            xaxis_title="Driver",
            yaxis_title="Speed (km/h)",
            height=390,
            hovermode="x unified",
        )
        fig_trap.update_layout(barmode="group")
        fig_trap.update_yaxes(range=[180, max(335, float(st_sub["st_max"].max()) + 12)])
        plotly_render(fig_trap, key="cmp_speed_traps")

    if 1 in sel_nums and telemetry is not None:
        moving = telemetry[telemetry["speed"] > 0]
        render_callout(
            f"<strong>High-Frequency Car Telemetry Availability:</strong> Full car-data telemetry "
            f"({len(telemetry):,} samples — speed, throttle, brake, RPM, gear, DRS) is collected "
            f"for <strong>{EVENT_INFO['telemetry_driver_name']} (#1 VER)</strong> only. "
            f"VER moving telemetry summary: Max Speed <strong>{moving['speed'].max():.0f} km/h</strong>, "
            f"Avg Moving Speed <strong>{moving['speed'].mean():.1f} km/h</strong>, "
            f"Max RPM <strong>{int(moving['rpm'].max()):,}</strong>. "
            "For multi-driver speed comparison, the lap-record speed trap chart above uses "
            "<code>i1_speed</code>, <code>i2_speed</code>, and <code>st_speed</code> recorded for every driver.",
            variant="info",
        )
    else:
        render_callout(
            "<strong>High-Frequency Car Telemetry Availability:</strong> Full car-data telemetry "
            "(throttle, brake, RPM, gear, DRS) is only available in the local dataset for "
            f"<strong>{EVENT_INFO['telemetry_driver_name']} (#1 VER)</strong>. "
            "Select VER to view his summary, or use the lap-record speed trap chart above "
            "(<code>i1_speed</code>, <code>i2_speed</code>, <code>st_speed</code>) for all drivers.",
            variant="warn",
        )
