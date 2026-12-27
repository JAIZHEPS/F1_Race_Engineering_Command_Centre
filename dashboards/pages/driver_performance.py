"""Page 2: Driver Performance — Lap summary metrics, filtering, and comparison."""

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
from dashboards.config import COLORS, DRIVER_COLORS
from dashboards.data_loader import (
    format_lap_time,
    load_driver_lap_performance,
    show_missing_data_error,
)


def render() -> None:
    render_page_header(
        title="Driver Performance",
        subtitle="Valid race lap performance across all 20 drivers — fastest, average, slowest, and lap counts",
    )

    df = load_driver_lap_performance()
    if df is None or len(df) == 0:
        show_missing_data_error(
            "Driver performance data",
            "data/processed/driver_lap_performance.csv",
        )
        return

    # Filters
    render_section_heading("INTERACTIVE FILTERS")
    f_col1, f_col2, f_col3 = st.columns([1.2, 1.8, 1.0])

    all_teams = sorted(df["team"].dropna().unique().tolist())
    with f_col1:
        selected_teams = st.multiselect(
            "Filter by Team",
            options=all_teams,
            default=all_teams,
            key="drv_perf_teams",
        )

    team_filtered = df[df["team"].isin(selected_teams)] if selected_teams else df.iloc[0:0]
    available_labels = team_filtered.sort_values("average_lap")["driver_label"].tolist()

    with f_col2:
        selected_labels = st.multiselect(
            "Filter by Driver",
            options=available_labels,
            default=available_labels,
            key="drv_perf_drivers",
        )

    metric_options = {
        "Average Lap Time (s)": "average_lap",
        "Fastest Lap Time (s)": "fastest_lap",
    }
    if "slowest_lap" in df.columns:
        metric_options["Slowest Lap Time (s)"] = "slowest_lap"
    metric_options["Total Valid Laps"] = "total_laps"

    with f_col3:
        metric_label = st.selectbox(
            "Comparison Metric",
            options=list(metric_options.keys()),
            index=0,
            key="drv_perf_metric",
        )

    filtered = team_filtered[team_filtered["driver_label"].isin(selected_labels)].copy()
    if filtered.empty:
        st.warning("No drivers match the current filters. Select at least one team and driver.")
        return

    # KPIs based on current selection
    best_avg = filtered.loc[filtered["average_lap"].idxmin()]
    best_fast = filtered.loc[filtered["fastest_lap"].idxmin()]
    total_valid = int(filtered["total_laps"].sum())

    if "slowest_lap" in filtered.columns:
        slowest_row = filtered.loc[filtered["slowest_lap"].idxmax()]
        slowest_val = f"{slowest_row['slowest_lap']:.3f}s"
        slowest_sub = f"{slowest_row['driver_code']} (#{int(slowest_row['driver_number'])}) · Check outlier"
    else:
        slowest_val = "N/A"
        slowest_sub = "Not in CSV"

    render_section_heading("PERFORMANCE HIGHLIGHTS")
    render_kpi_row(
        [
            {
                "label": "BEST AVERAGE PACE",
                "value": f"{best_avg['driver_code']} (#{int(best_avg['driver_number'])})",
                "sub": f"{best_avg['average_lap']:.3f}s ({format_lap_time(best_avg['average_lap'])})",
                "accent": COLORS["green"],
                "value_color": COLORS["green"],
            },
            {
                "label": "FASTEST SINGLE LAP",
                "value": f"{best_fast['fastest_lap']:.3f}s",
                "sub": f"{best_fast['driver_code']} · {best_fast['team']}",
                "accent": COLORS["cyan"],
            },
            {
                "label": "SLOWEST VALID LAP",
                "value": slowest_val,
                "sub": slowest_sub,
                "accent": COLORS["amber"],
            },
            {
                "label": "VALID LAPS (FILTERED)",
                "value": f"{total_valid:,}",
                "sub": f"Across {len(filtered)} selected driver(s)",
                "accent": COLORS["red"],
            },
        ]
    )

    # Full-width Driver Comparison Chart
    render_section_heading("DRIVER COMPARISON CHART")
    metric_col = metric_options[metric_label]
    ascending = metric_col != "total_laps"
    plot_df = filtered.sort_values(metric_col, ascending=ascending).reset_index(drop=True)
    bar_colors = [DRIVER_COLORS.get(c, COLORS["cyan"]) for c in plot_df["driver_code"]]

    fig = go.Figure()
    fig.add_trace(
        go.Bar(
            x=plot_df[metric_col],
            y=plot_df["driver_label"],
            orientation="h",
            marker=dict(color=bar_colors, line=dict(width=0)),
            text=[
                f"{int(v)}" if metric_col == "total_laps" else f"{v:.3f}s"
                for v in plot_df[metric_col]
            ],
            textposition="outside",
            customdata=plot_df[["driver_name", "team", "fastest_lap", "average_lap", "total_laps"]],
            hovertemplate=(
                "<b>%{y} — %{customdata[0]}</b><br>"
                "Team: %{customdata[1]}<br>"
                "Average Lap: %{customdata[3]:.3f}s<br>"
                "Fastest Lap: %{customdata[2]:.3f}s<br>"
                "Valid Laps: %{customdata[4]}<extra></extra>"
            ),
        )
    )

    chart_height = max(360, len(plot_df) * 28 + 90)
    apply_dark_layout(
        fig,
        title=f"Drivers Ranked by {metric_label}",
        xaxis_title=metric_label,
        yaxis_title="",
        height=chart_height,
        showlegend=False,
    )
    fig.update_yaxes(autorange="reversed")
    if metric_col != "total_laps":
        pad = max(1.0, (float(plot_df[metric_col].max()) - float(plot_df[metric_col].min())) * 0.25)
        x_lo = max(0, float(plot_df[metric_col].min()) - pad)
        x_hi = float(plot_df[metric_col].max()) + pad
        fig.update_xaxes(range=[x_lo, x_hi])
    plotly_render(fig, key="drv_perf_main_chart")

    # Spread chart: Fastest vs Average Lap
    render_section_heading("PACE CONSISTENCY: FASTEST VS AVERAGE LAP")
    spread_df = filtered.sort_values("average_lap").copy()
    spread_df["gap_to_fastest_self"] = spread_df["average_lap"] - spread_df["fastest_lap"]

    fig_scatter = go.Figure()
    fig_scatter.add_trace(
        go.Scatter(
            x=spread_df["fastest_lap"],
            y=spread_df["average_lap"],
            mode="markers+text",
            text=spread_df["driver_code"],
            textposition="top center",
            textfont=dict(size=10, color=COLORS["text"]),
            marker=dict(
                size=13,
                color=[DRIVER_COLORS.get(c, COLORS["cyan"]) for c in spread_df["driver_code"]],
                line=dict(color=COLORS["bg"], width=1.5),
            ),
            customdata=spread_df[["driver_name", "team", "gap_to_fastest_self", "total_laps"]],
            hovertemplate=(
                "<b>%{text} — %{customdata[0]}</b><br>"
                "Team: %{customdata[1]}<br>"
                "Fastest Lap: %{x:.3f}s<br>"
                "Average Lap: %{y:.3f}s<br>"
                "Avg − Fastest: +%{customdata[2]:.3f}s<br>"
                "Valid Laps: %{customdata[3]}<extra></extra>"
            ),
        )
    )
    apply_dark_layout(
        fig_scatter,
        title="Fastest Lap vs Average Race Lap (bottom-left indicates stronger overall pace)",
        xaxis_title="Fastest Lap (s)",
        yaxis_title="Average Lap (s)",
        height=420,
        showlegend=False,
    )
    plotly_render(fig_scatter, key="drv_perf_scatter")

    # Sortable Data Table
    render_section_heading("DRIVER PERFORMANCE TABLE")
    table_cols = ["driver_code", "driver_number", "driver_name", "team", "fastest_lap", "average_lap"]
    if "slowest_lap" in filtered.columns:
        table_cols.append("slowest_lap")
    table_cols.append("total_laps")

    table_df = filtered[table_cols].sort_values("average_lap").reset_index(drop=True)
    table_df.insert(0, "Rank", range(1, len(table_df) + 1))
    table_df["Delta vs Leader (s)"] = table_df["average_lap"] - table_df["average_lap"].min()

    rename_map = {
        "driver_code": "Code",
        "driver_number": "No.",
        "driver_name": "Driver",
        "team": "Team",
        "fastest_lap": "Fastest Lap (s)",
        "average_lap": "Average Lap (s)",
        "slowest_lap": "Slowest Lap (s)",
        "total_laps": "Valid Laps",
    }
    display_df = table_df.rename(columns=rename_map)

    col_cfg = {
        "Fastest Lap (s)": st.column_config.NumberColumn(format="%.3f"),
        "Average Lap (s)": st.column_config.NumberColumn(format="%.3f"),
        "Delta vs Leader (s)": st.column_config.NumberColumn(format="+%.3f"),
    }
    if "Slowest Lap (s)" in display_df.columns:
        col_cfg["Slowest Lap (s)"] = st.column_config.NumberColumn(format="%.3f")

    st.dataframe(display_df, width="stretch", hide_index=True, column_config=col_cfg)

    render_callout(
        "<strong>Note on Slowest Lap:</strong> Valid laps exclude missing durations, zero/negative values, "
        "and pit-out laps (<code>is_pit_out_lap == False</code>). Driver #2 (SAR) includes a "
        "<strong>161.860s</strong> valid lap on Lap 10 that noticeably raises both his slowest lap "
        "and average lap time.",
        variant="info",
    )
