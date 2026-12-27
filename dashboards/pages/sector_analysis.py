"""Page 8: Sector Analysis — Sector 1, Sector 2, and Sector 3 driver performance."""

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
from dashboards.data_loader import load_driver_sector_performance, show_missing_data_error


def _sector_bar(df, col: str, title: str, accent: str, key: str) -> None:
    s_df = df.sort_values(col, ascending=True).reset_index(drop=True)
    s_df["delta"] = s_df[col] - s_df[col].min()
    fig = go.Figure(
        go.Bar(
            x=s_df[col],
            y=s_df["driver_label"],
            orientation="h",
            marker=dict(
                color=[
                    accent if i == 0 else DRIVER_COLORS.get(c, COLORS["cyan"])
                    for i, c in enumerate(s_df["driver_code"])
                ],
                line=dict(width=0),
            ),
            text=[f"{v:.3f}s" for v in s_df[col]],
            textposition="outside",
            customdata=s_df[["driver_name", "team", "delta"]],
            hovertemplate=(
                "<b>%{y} — %{customdata[0]}</b><br>"
                "Team: %{customdata[1]}<br>"
                "Average Time: %{x:.3f}s<br>"
                "Gap to Leader: +%{customdata[2]:.3f}s<extra></extra>"
            ),
        )
    )
    apply_dark_layout(
        fig,
        title=title,
        xaxis_title="Average Sector Time (s)",
        yaxis_title="",
        height=560,
        showlegend=False,
    )
    fig.update_yaxes(autorange="reversed")
    pad = max(0.35, (float(s_df[col].max()) - float(s_df[col].min())) * 0.25)
    fig.update_xaxes(range=[max(0, float(s_df[col].min()) - pad), float(s_df[col].max()) + pad])
    plotly_render(fig, key=key)


def render() -> None:
    render_page_header(
        title="Sector Analysis",
        subtitle="Driver-wise average Sector 1, Sector 2, and Sector 3 performance across valid race laps",
    )

    df = load_driver_sector_performance()
    if df is None or len(df) == 0:
        show_missing_data_error(
            "Sector performance data",
            "data/processed/driver_sector_performance.csv",
        )
        return

    s1_best = df.loc[df["duration_sector_1"].idxmin()]
    s2_best = df.loc[df["duration_sector_2"].idxmin()]
    s3_best = df.loc[df["duration_sector_3"].idxmin()]
    theoretical_sum = (
        float(s1_best["duration_sector_1"])
        + float(s2_best["duration_sector_2"])
        + float(s3_best["duration_sector_3"])
    )

    render_section_heading("FASTEST AVERAGE DRIVER BY SECTOR")
    render_kpi_row(
        [
            {
                "label": "FASTEST SECTOR 1 (AVG)",
                "value": f"{s1_best['driver_code']} (#{int(s1_best['driver_number'])})",
                "sub": f"{s1_best['duration_sector_1']:.3f}s · {s1_best['team']}",
                "accent": COLORS["green"],
                "value_color": COLORS["green"],
            },
            {
                "label": "FASTEST SECTOR 2 (AVG)",
                "value": f"{s2_best['driver_code']} (#{int(s2_best['driver_number'])})",
                "sub": f"{s2_best['duration_sector_2']:.3f}s · {s2_best['team']}",
                "accent": COLORS["cyan"],
                "value_color": COLORS["cyan"],
            },
            {
                "label": "FASTEST SECTOR 3 (AVG)",
                "value": f"{s3_best['driver_code']} (#{int(s3_best['driver_number'])})",
                "sub": f"{s3_best['duration_sector_3']:.3f}s · {s3_best['team']}",
                "accent": COLORS["amber"],
                "value_color": COLORS["amber"],
            },
            {
                "label": "COMPOSITE AVG BEST",
                "value": f"{theoretical_sum:.3f}s",
                "sub": "Sum of best average S1 + S2 + S3",
                "accent": COLORS["red"],
            },
        ]
    )

    # Interactive Sector Tabs
    render_section_heading("SECTOR-BY-SECTOR COMPARISON")
    tab1, tab2, tab3, tab_all = st.tabs(
        ["Sector 1", "Sector 2", "Sector 3", "Stacked Total Breakdown"]
    )
    with tab1:
        _sector_bar(
            df,
            "duration_sector_1",
            "Sector 1 — Average Time by Driver (seconds)",
            COLORS["green"],
            "sector_s1_bar",
        )
    with tab2:
        _sector_bar(
            df,
            "duration_sector_2",
            "Sector 2 — Average Time by Driver (seconds)",
            COLORS["cyan"],
            "sector_s2_bar",
        )
    with tab3:
        _sector_bar(
            df,
            "duration_sector_3",
            "Sector 3 — Average Time by Driver (seconds)",
            COLORS["amber"],
            "sector_s3_bar",
        )
    with tab_all:
        tot_df = df.copy()
        tot_df["total_avg"] = (
            tot_df["duration_sector_1"]
            + tot_df["duration_sector_2"]
            + tot_df["duration_sector_3"]
        )
        tot_df = tot_df.sort_values("total_avg", ascending=True)
        fig_stack = go.Figure()
        for col, name, color in [
            ("duration_sector_1", "Sector 1", COLORS["green"]),
            ("duration_sector_2", "Sector 2", COLORS["cyan"]),
            ("duration_sector_3", "Sector 3", COLORS["amber"]),
        ]:
            fig_stack.add_trace(
                go.Bar(
                    name=name,
                    x=tot_df["driver_code"],
                    y=tot_df[col],
                    marker_color=color,
                    hovertemplate=f"<b>%{{x}}</b> · {name}: %{{y:.3f}}s<extra></extra>",
                )
            )
        apply_dark_layout(
            fig_stack,
            title="Stacked Average Sector Times (S1 + S2 + S3)",
            xaxis_title="Driver",
            yaxis_title="Time (s)",
            height=450,
            showlegend=True,
            hovermode="x unified",
        )
        fig_stack.update_layout(barmode="stack")
        plotly_render(fig_stack, key="sector_stacked_bar")

    # Full Sector Table
    render_section_heading("DRIVER-WISE SECTOR PERFORMANCE TABLE")
    table = df.copy()
    table["Total (S1+S2+S3)"] = (
        table["duration_sector_1"] + table["duration_sector_2"] + table["duration_sector_3"]
    )
    table = table.sort_values("Total (S1+S2+S3)").reset_index(drop=True)
    table.insert(0, "Rank", range(1, len(table) + 1))

    display = table[
        [
            "Rank",
            "driver_code",
            "driver_number",
            "driver_name",
            "team",
            "duration_sector_1",
            "duration_sector_2",
            "duration_sector_3",
            "Total (S1+S2+S3)",
        ]
    ].rename(
        columns={
            "driver_code": "Code",
            "driver_number": "No.",
            "driver_name": "Driver",
            "team": "Team",
            "duration_sector_1": "Sector 1 (s)",
            "duration_sector_2": "Sector 2 (s)",
            "duration_sector_3": "Sector 3 (s)",
        }
    )

    st.dataframe(
        display,
        width="stretch",
        hide_index=True,
        column_config={
            "Sector 1 (s)": st.column_config.NumberColumn(format="%.3f"),
            "Sector 2 (s)": st.column_config.NumberColumn(format="%.3f"),
            "Sector 3 (s)": st.column_config.NumberColumn(format="%.3f"),
            "Total (S1+S2+S3)": st.column_config.NumberColumn(format="%.3f"),
        },
    )

    render_callout(
        "<strong>Data Note:</strong> Sector values are mean durations across valid non-pit-out laps "
        "from <code>data/processed/driver_sector_performance.csv</code>. "
        "SAR's (#2) Sector 1 average is elevated by the 83.300s Sector 1 recorded on Lap 10 "
        "(the 161.860s outlier lap).",
        variant="info",
    )
