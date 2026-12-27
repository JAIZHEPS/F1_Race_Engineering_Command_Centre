"""
F1 Race Engineering Command Centre
Integrated Streamlit web application entry point.

Run locally with:
    streamlit run main.py
"""

import streamlit as st

st.set_page_config(
    page_title="F1 Race Engineering Command Centre",
    page_icon="🏁",
    layout="wide",
    initial_sidebar_state="expanded",
)

from dashboards.components import inject_custom_css, render_footer
from dashboards.config import EVENT_INFO, NAV_PAGES
from dashboards.pages import (
    about_project,
    driver_comparison,
    driver_performance,
    drs_analysis,
    gear_analysis,
    lap_time_analysis,
    overview,
    race_strategy,
    sector_analysis,
    speed_analysis,
    throttle_brake,
    tire_performance,
)

PAGE_ROUTER = {
    "Overview": overview.render,
    "Driver Performance": driver_performance.render,
    "Speed Analysis": speed_analysis.render,
    "Throttle & Brake Analysis": throttle_brake.render,
    "Gear Analysis": gear_analysis.render,
    "DRS Analysis": drs_analysis.render,
    "Lap Time Analysis": lap_time_analysis.render,
    "Sector Analysis": sector_analysis.render,
    "Tire Performance": tire_performance.render,
    "Race Strategy": race_strategy.render,
    "Driver Comparison": driver_comparison.render,
    "About Project": about_project.render,
}


def main() -> None:
    inject_custom_css()

    with st.sidebar:
        st.markdown(
            f"""
            <div class="f1-sidebar-brand">
                <div class="f1-brand">F1 / TELEMETRY HUB</div>
                <div class="f1-sidebar-title">RACE ENGINEERING<br>COMMAND CENTRE</div>
                <div class="f1-sidebar-sub">
                    {EVENT_INFO['event_name']} · {EVENT_INFO['session']}<br>
                    OpenF1 Session Key: {EVENT_INFO['session_key']}
                </div>
            </div>
            """,
            unsafe_allow_html=True,
        )

        st.markdown(
            "<div style='font-size:0.68rem;font-weight:700;letter-spacing:0.14em;"
            "color:#64748B;margin-bottom:0.35rem;text-transform:uppercase;'>"
            "Navigation</div>",
            unsafe_allow_html=True,
        )

        nav_labels = [f"{icon}  {name}" for name, icon in NAV_PAGES]
        selected_label = st.radio(
            "Navigate to section",
            options=nav_labels,
            index=0,
            label_visibility="collapsed",
            key="sidebar_nav",
        )
        selected_idx = nav_labels.index(selected_label)
        selected_page = NAV_PAGES[selected_idx][0]

        st.markdown(
            """
            <div style="margin-top:1.4rem;padding:0.75rem 0.85rem;border:1px solid #243044;
                 border-radius:8px;background:#111827;font-size:0.74rem;color:#9CA3AF;line-height:1.45;">
                <div style="color:#00E676;font-weight:700;font-size:0.68rem;letter-spacing:0.12em;
                     margin-bottom:0.25rem;">● LOCAL DATASET LOADED</div>
                Pre-processed OpenF1 CSVs cached in memory. No live API calls on page switches.
            </div>
            """,
            unsafe_allow_html=True,
        )

    render_fn = PAGE_ROUTER.get(selected_page, overview.render)
    try:
        render_fn()
    except Exception as exc:
        st.error(
            f"**Unable to render `{selected_page}`.**\n\n"
            f"An unexpected error occurred: `{type(exc).__name__}: {exc}`. "
            "Verify that the processed CSV files in `data/processed/` are intact."
        )

    render_footer()


if __name__ == "__main__":
    main()
