"""Page 10: Race Strategy — Stint sequences, compounds, lengths, and transitions."""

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
from dashboards.config import COLORS, COMPOUND_COLORS
from dashboards.data_loader import (
    load_driver_lap_performance,
    load_laps,
    load_stints,
    show_missing_data_error,
)


def render() -> None:
    render_page_header(
        title="Race Strategy",
        subtitle="Driver stint sequences, compound choices, stint lengths, and lap-based pit-stop transitions",
    )

    stints = load_stints()
    laps = load_laps()
    driver_perf = load_driver_lap_performance()

    if stints is None or len(stints) == 0:
        show_missing_data_error(
            "Tire stint dataset",
            "data/raw/bahrain_2024_stints.csv (or data/processed/tire_lap_performance.csv)",
        )
        return

    # Build strategy summary per driver
    strat_rows = []
    for drv_num, grp in stints.sort_values(["driver_number", "stint_number"]).groupby("driver_number"):
        seq = " → ".join(grp["compound"].astype(str).tolist())
        n_stints = len(grp)
        est_stops = max(0, n_stints - 1)
        stop_laps = grp["lap_end"].iloc[:-1].dropna().astype(int).tolist() if est_stops > 0 else []
        strat_rows.append(
            {
                "driver_number": int(drv_num),
                "driver_code": grp["driver_code"].iloc[0],
                "driver_name": grp["driver_name"].iloc[0],
                "team": grp["team"].iloc[0],
                "stints": n_stints,
                "stint_transitions": est_stops,
                "strategy_sequence": seq,
                "transition_after_laps": ", ".join(str(x) for x in stop_laps) if stop_laps else "—",
                "total_stint_laps": int(grp["stint_length"].sum()),
                "avg_stint_len": float(grp["stint_length"].mean()),
            }
        )
    strat_df = pd.DataFrame(strat_rows)
    if driver_perf is not None:
        order_map = {
            int(r["driver_number"]): idx
            for idx, r in driver_perf.sort_values("average_lap").reset_index(drop=True).iterrows()
        }
        strat_df["pace_order"] = strat_df["driver_number"].map(order_map).fillna(99)
    else:
        strat_df["pace_order"] = strat_df["driver_number"]
    strat_df = strat_df.sort_values("pace_order").reset_index(drop=True)

    # KPIs
    most_common_seq = strat_df["strategy_sequence"].value_counts().idxmax()
    most_common_cnt = int(strat_df["strategy_sequence"].value_counts().max())
    avg_stint_length = float(stints["stint_length"].mean())
    total_transitions = int(strat_df["stint_transitions"].sum())
    pit_out_count = int(laps["is_pit_out_lap"].sum()) if laps is not None else 0

    render_section_heading("STRATEGY SUMMARY KPIs")
    render_kpi_row(
        [
            {
                "label": "MOST COMMON STRATEGY",
                "value": f"{most_common_cnt} drivers",
                "sub": most_common_seq,
                "accent": COLORS["red"],
            },
            {
                "label": "TOTAL STINT RECORDS",
                "value": f"{len(stints)}",
                "sub": f"Across {strat_df['driver_number'].nunique()} drivers",
                "accent": COLORS["cyan"],
            },
            {
                "label": "STINT TRANSITIONS",
                "value": f"{total_transitions}",
                "sub": f"{pit_out_count} pit-out laps flagged in lap data",
                "accent": COLORS["amber"],
            },
            {
                "label": "AVG STINT LENGTH",
                "value": f"{avg_stint_length:.1f} laps",
                "sub": f"Range: {int(stints['stint_length'].min())}–{int(stints['stint_length'].max())} laps",
                "accent": COLORS["green"],
            },
        ]
    )

    # Full-width Stint Strategy Timeline (Gantt-style horizontal stacked bars)
    render_section_heading("DRIVER STINT SEQUENCE TIMELINE")
    driver_order = strat_df["driver_code"].tolist()

    fig = go.Figure()
    seen_legend = set()

    for _, row in stints.sort_values(["driver_number", "stint_number"]).iterrows():
        comp = str(row["compound"])
        show_leg = comp not in seen_legend
        seen_legend.add(comp)
        lap_start = float(row["lap_start"])
        lap_end = float(row["lap_end"])
        length = float(row["stint_length"])
        tyre_age = (
            int(row["tyre_age_at_start"])
            if "tyre_age_at_start" in row and not pd.isna(row["tyre_age_at_start"])
            else None
        )
        age_text = f"Tyre Age at Start: {tyre_age} laps<br>" if tyre_age is not None else ""
        text_color = "#080B12" if comp == "HARD" else "#FFFFFF"

        fig.add_trace(
            go.Bar(
                name=comp,
                legendgroup=comp,
                showlegend=show_leg,
                y=[row["driver_code"]],
                x=[length],
                base=[lap_start - 1],
                orientation="h",
                marker=dict(
                    color=COMPOUND_COLORS.get(comp, COLORS["cyan"]),
                    line=dict(color=COLORS["bg"], width=1.6),
                ),
                text=[f"{comp[0]} ({int(length)})" if length >= 4 else comp[0]],
                textposition="inside",
                insidetextanchor="middle",
                textfont=dict(size=10, color=text_color, family="Arial"),
                hovertemplate=(
                    f"<b>{row['driver_code']} — {row['driver_name']}</b> ({row['team']})<br>"
                    f"Stint #{int(row['stint_number'])} · <b>{comp}</b><br>"
                    f"Laps {int(lap_start)}–{int(lap_end)} ({int(length)} laps)<br>"
                    f"{age_text}"
                    "<extra></extra>"
                ),
            )
        )

    apply_dark_layout(
        fig,
        title="Full-Field Tire Stint Strategy Map (Ordered by Average Race Pace)",
        xaxis_title="Race Lap Number",
        yaxis_title="Driver",
        height=620,
        showlegend=True,
    )
    fig.update_layout(
        barmode="overlay",
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1.0),
    )
    fig.update_yaxes(categoryorder="array", categoryarray=driver_order, autorange="reversed")
    fig.update_xaxes(range=[0, max(58, float(stints["lap_end"].max()) + 1)], dtick=5)
    plotly_render(fig, key="strategy_gantt")

    # Strategy Comparison Charts
    render_section_heading("STRATEGY PATTERN & STINT LENGTH COMPARISON")
    col_l, col_r = st.columns([1.15, 1.0], gap="medium")

    with col_l:
        seq_counts = strat_df["strategy_sequence"].value_counts().reset_index()
        seq_counts.columns = ["Strategy", "Drivers"]
        fig_seq = go.Figure(
            go.Bar(
                x=seq_counts["Drivers"],
                y=seq_counts["Strategy"],
                orientation="h",
                marker_color=COLORS["cyan"],
                text=seq_counts["Drivers"],
                textposition="outside",
                hovertemplate="<b>%{y}</b><br>Drivers: %{x}<extra></extra>",
            )
        )
        apply_dark_layout(
            fig_seq,
            title="Strategy Sequence Frequency Across Field",
            xaxis_title="Number of Drivers",
            yaxis_title="",
            height=340,
            showlegend=False,
        )
        fig_seq.update_yaxes(autorange="reversed")
        fig_seq.update_xaxes(dtick=2, range=[0, float(seq_counts["Drivers"].max()) + 2.5])
        plotly_render(fig_seq, key="strategy_seq_freq")

    with col_r:
        fig_len = go.Figure()
        for comp in sorted(stints["compound"].unique()):
            sub = stints[stints["compound"] == comp]
            fig_len.add_trace(
                go.Box(
                    y=sub["stint_length"],
                    name=comp,
                    marker_color=COMPOUND_COLORS.get(comp, COLORS["cyan"]),
                    boxmean=True,
                )
            )
        apply_dark_layout(
            fig_len,
            title="Stint Length Distribution by Compound",
            xaxis_title="Compound",
            yaxis_title="Stint Length (laps)",
            height=340,
            showlegend=False,
        )
        plotly_render(fig_len, key="strategy_len_box")

    # Strategy Comparison Table
    render_section_heading("DRIVER STRATEGY TABLE")
    st.dataframe(
        strat_df[
            [
                "driver_code",
                "driver_number",
                "driver_name",
                "team",
                "stints",
                "stint_transitions",
                "strategy_sequence",
                "transition_after_laps",
                "total_stint_laps",
            ]
        ].rename(
            columns={
                "driver_code": "Code",
                "driver_number": "No.",
                "driver_name": "Driver",
                "team": "Team",
                "stints": "Stints",
                "stint_transitions": "Transitions (Stops)",
                "strategy_sequence": "Compound Sequence",
                "transition_after_laps": "Stint End Laps",
                "total_stint_laps": "Total Stint Laps",
            }
        ),
        width="stretch",
        hide_index=True,
    )

    data_origin = stints.attrs.get("source", "processed")
    source_note = (
        "<code>data/raw/bahrain_2024_stints.csv</code>"
        if data_origin == "raw"
        else "<code>data/processed/tire_lap_performance.csv</code> (fallback)"
    )
    render_callout(
        f"<strong>Data Source &amp; Strategy Caveats:</strong> Loaded from {source_note}. "
        "Pit-stop transitions are inferred strictly from consecutive stint lap boundaries "
        "(<code>lap_end</code> → next <code>lap_start</code>) and corroborated by the "
        f"<strong>{pit_out_count}</strong> pit-out lap flags in the cleaned lap dataset "
        "(note: extra pit-out flags can occur from early/unusual stops or lap-1 incidents). "
        "Exact pit-lane stationary durations and pit-stop timestamps are <strong>not included</strong> "
        "in the available CSVs and are therefore not fabricated.",
        variant="info",
    )
