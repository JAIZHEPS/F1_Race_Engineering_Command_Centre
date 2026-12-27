"""Page 6: DRS Analysis — Careful classification of raw OpenF1 DRS codes."""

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
from dashboards.config import COLORS, DRS_CATEGORY_COLORS, EVENT_INFO
from dashboards.data_loader import load_telemetry, show_missing_data_error


def render() -> None:
    render_page_header(
        title="DRS Analysis",
        subtitle=(
            f"{EVENT_INFO['telemetry_driver_name']} (#{EVENT_INFO['telemetry_driver_number']}) · "
            "Drag Reduction System state classification from raw OpenF1 codes"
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

    total = len(df)
    cat_order = [
        "DRS ON (Confirmed Active)",
        "DRS OFF (Confirmed Inactive)",
        "DRS Eligible (Detected)",
        "Unknown / Indeterminate",
    ]
    cat_counts = df["drs_category"].value_counts().reindex(cat_order, fill_value=0)

    n_on = int(cat_counts["DRS ON (Confirmed Active)"])
    n_off = int(cat_counts["DRS OFF (Confirmed Inactive)"])
    n_elig = int(cat_counts["DRS Eligible (Detected)"])
    n_unk = int(cat_counts["Unknown / Indeterminate"])

    render_section_heading("DRS STATE CLASSIFICATION SUMMARY")
    render_kpi_row(
        [
            {
                "label": "DRS ON (CONFIRMED ACTIVE)",
                "value": f"{n_on:,}",
                "sub": f"{n_on / total * 100:.3f}% · Codes 10, 12, 14",
                "accent": COLORS["green"],
                "value_color": COLORS["green"],
            },
            {
                "label": "DRS OFF (CONFIRMED INACTIVE)",
                "value": f"{n_off:,}",
                "sub": f"{n_off / total * 100:.2f}% · Codes 0, 1",
                "accent": COLORS["red"],
            },
            {
                "label": "DRS ELIGIBLE (DETECTED)",
                "value": f"{n_elig:,}",
                "sub": f"{n_elig / total * 100:.3f}% · Code 8",
                "accent": COLORS["amber"],
                "value_color": COLORS["amber"],
            },
            {
                "label": "UNKNOWN / INDETERMINATE",
                "value": f"{n_unk:,}",
                "sub": f"{n_unk / total * 100:.3f}% · Codes 2, 3 (not merged into OFF)",
                "accent": COLORS["text_secondary"],
            },
        ]
    )

    render_callout(
        "<strong>Conservative State Mapping:</strong> Not every non-zero DRS code indicates an open rear wing. "
        "Following <code>src/drs_analysis.py</code>, codes <code>10, 12, 14</code> are treated as "
        "<strong>confirmed DRS ON</strong>, code <code>8</code> as <strong>eligible/detected</strong>, "
        "codes <code>0, 1</code> as <strong>confirmed DRS OFF</strong>, and codes <code>2, 3</code> are "
        "explicitly preserved as <strong>Unknown / Indeterminate</strong> rather than silently grouped into OFF.",
        variant="warn",
    )

    # Bar + Raw Code Breakdown
    render_section_heading("DRS STATE DISTRIBUTION")
    col_l, col_r = st.columns([1.15, 1.0], gap="medium")

    with col_l:
        bar_colors = [DRS_CATEGORY_COLORS[k] for k in cat_counts.index]
        use_log = st.checkbox(
            "Use logarithmic Y-axis (improves visibility of rare ON / Eligible / Unknown states)",
            value=True,
            key="drs_log_scale",
        )
        fig_bar = go.Figure(
            go.Bar(
                x=["DRS ON", "DRS OFF", "Eligible", "Unknown"],
                y=cat_counts.values,
                marker=dict(color=bar_colors, line=dict(width=0)),
                text=[f"{int(v):,}" for v in cat_counts.values],
                textposition="outside",
                hovertemplate="<b>%{x}</b><br>Samples: %{y:,}<extra></extra>",
            )
        )
        apply_dark_layout(
            fig_bar,
            title="Classified DRS Status Distribution",
            xaxis_title="DRS Status Category",
            yaxis_title="Telemetry Samples" + (" (log scale)" if use_log else ""),
            height=410,
            showlegend=False,
        )
        if use_log:
            fig_bar.update_yaxes(type="log")
        plotly_render(fig_bar, key="drs_category_bar")

    with col_r:
        raw_counts = df["drs"].value_counts().sort_index().reset_index()
        raw_counts.columns = ["DRS Code", "Samples"]
        raw_counts["Category"] = raw_counts["DRS Code"].map(
            lambda c: df.loc[df["drs"] == c, "drs_category"].iloc[0]
        )
        raw_counts["Share (%)"] = raw_counts["Samples"] / total * 100
        raw_counts["Avg Speed (km/h)"] = raw_counts["DRS Code"].map(
            lambda c: df.loc[df["drs"] == c, "speed"].mean()
        )

        fig_raw = go.Figure(
            go.Bar(
                x=[f"Code {int(c)}" for c in raw_counts["DRS Code"]],
                y=raw_counts["Samples"],
                marker_color=[DRS_CATEGORY_COLORS.get(cat, COLORS["muted"]) for cat in raw_counts["Category"]],
                text=[f"{int(v):,}" for v in raw_counts["Samples"]],
                textposition="outside",
                customdata=raw_counts[["Category", "Avg Speed (km/h)"]],
                hovertemplate=(
                    "<b>%{x}</b><br>"
                    "Classification: %{customdata[0]}<br>"
                    "Samples: %{y:,}<br>"
                    "Avg Speed: %{customdata[1]:.1f} km/h<extra></extra>"
                ),
            )
        )
        apply_dark_layout(
            fig_raw,
            title="Raw OpenF1 DRS Code Counts",
            xaxis_title="Raw Telemetry Code",
            yaxis_title="Telemetry Samples (log scale)",
            height=410,
            showlegend=False,
        )
        fig_raw.update_yaxes(type="log")
        plotly_render(fig_raw, key="drs_raw_codes")

    # Timeline of Non-OFF DRS events
    render_section_heading("NON-INACTIVE DRS EVENTS OVER SESSION TIMELINE")
    active_events = df[df["drs"] >= 2].copy()
    if not active_events.empty:
        fig_tl = go.Figure()
        for cat in [
            "Unknown / Indeterminate",
            "DRS Eligible (Detected)",
            "DRS ON (Confirmed Active)",
        ]:
            sub = active_events[active_events["drs_category"] == cat]
            if sub.empty:
                continue
            fig_tl.add_trace(
                go.Scatter(
                    x=sub["date"],
                    y=sub["speed"],
                    mode="markers",
                    name=cat,
                    marker=dict(
                        size=8,
                        color=DRS_CATEGORY_COLORS[cat],
                        line=dict(color=COLORS["bg"], width=0.8),
                    ),
                    customdata=sub[["drs", "n_gear", "throttle"]],
                    hovertemplate=(
                        f"<b>{cat}</b><br>"
                        "Time: %{x|%H:%M:%S} UTC<br>"
                        "Speed: %{y:.0f} km/h<br>"
                        "Raw Code: %{customdata[0]} · Gear %{customdata[1]} · Thr %{customdata[2]}%<extra></extra>"
                    ),
                )
            )
        apply_dark_layout(
            fig_tl,
            title="Speed at Recorded DRS ON, Eligible & Unknown Samples",
            xaxis_title="Session Timestamp (UTC)",
            yaxis_title="Speed (km/h)",
            height=380,
            showlegend=True,
        )
        plotly_render(fig_tl, key="drs_timeline_scatter")
    else:
        st.info("No non-zero DRS state transitions recorded in this dataset.")

    render_section_heading("RAW DRS CODE BREAKDOWN TABLE")
    st.dataframe(
        raw_counts,
        width="stretch",
        hide_index=True,
        column_config={
            "DRS Code": st.column_config.NumberColumn(format="%d"),
            "Samples": st.column_config.NumberColumn(format="%d"),
            "Share (%)": st.column_config.NumberColumn(format="%.4f%%"),
            "Avg Speed (km/h)": st.column_config.NumberColumn(format="%.1f"),
        },
    )
