"""Page 12: About Project — Documentation, methodology, stack, limitations, and structure."""

import streamlit as st

from dashboards.components import (
    render_callout,
    render_kpi_row,
    render_page_header,
    render_section_heading,
)
from dashboards.config import COLORS, EVENT_INFO


def render() -> None:
    render_page_header(
        title="About Project",
        subtitle="F1 Race Engineering Command Centre — architecture, data provenance, methodology, and limitations",
        badge="DOCUMENTATION",
    )

    render_section_heading("PROJECT OBJECTIVE")
    st.markdown(
        """
        The **F1 Race Engineering Command Centre** is an integrated Formula 1 race analytics web
        application designed to transform raw historical race data into an interactive, pit-wall-style
        engineering workspace. Rather than presenting disconnected scripts or static HTML files, the
        platform consolidates driver performance, car telemetry, lap/sector timing, tire compound analysis,
        and race stint strategy inside a single **Streamlit + Plotly** application.
        """
    )

    render_section_heading("DATA SOURCE & SCOPE")
    render_kpi_row(
        [
            {
                "label": "EVENT",
                "value": "Bahrain GP 2024",
                "sub": EVENT_INFO["circuit"],
                "accent": COLORS["red"],
            },
            {
                "label": "OPENF1 SESSION KEY",
                "value": str(EVENT_INFO["session_key"]),
                "sub": f"Meeting Key {EVENT_INFO['meeting_key']} · Race",
                "accent": COLORS["cyan"],
            },
            {
                "label": "API PROVIDER",
                "value": "OpenF1 API",
                "sub": "Free historical REST endpoints",
                "accent": COLORS["green"],
            },
            {
                "label": "AUTH REQUIRED",
                "value": "None",
                "sub": "No paid F1TV credentials needed",
                "accent": COLORS["amber"],
            },
        ]
    )

    st.markdown(
        """
        - **Source Endpoint:** `https://api.openf1.org/v1/` (historical 2024 Bahrain Grand Prix Race, `session_key=9472`).
        - **Lap Records:** 1,129 total lap rows across all 20 drivers (1,086 valid non-pit-out laps matched to tire stints).
        - **Telemetry Records:** 34,819 car-data telemetry samples for **Max Verstappen (#1 VER)**.
        - **Stint Records:** 63 stint entries covering compounds, lap ranges, and starting tyre age.
        - **No Live API Polling:** All dashboard views read directly from pre-processed local CSV datasets cached via `@st.cache_data`.
        """
    )

    render_section_heading("TECHNOLOGY STACK")
    col1, col2 = st.columns(2, gap="medium")
    with col1:
        st.markdown(
            """
            - **Language:** Python 3.14.4
            - **Web Framework:** Streamlit
            - **Visualization:** Plotly (interactive dark engineering charts)
            - **Data Processing:** Pandas & NumPy
            """
        )
    with col2:
        st.markdown(
            """
            - **Supporting Libraries:** Matplotlib, Requests
            - **Optional Data Tooling:** FastF1 (no paid F1TV credentials used)
            - **Data Storage:** Local CSV datasets (`data/processed/`)
            - **Deployment Target:** Local & Streamlit Community Cloud
            """
        )

    render_section_heading("ANALYTICAL METHODS")
    st.markdown(
        """
        1. **Valid Lap Filtering:** Excludes missing, zero, or negative lap durations and pit-out laps (`is_pit_out_lap == False`) to focus on representative race laps.
        2. **Outlier Visibility:** Preserves authentic valid-lap records while explicitly identifying extreme anomalies (e.g., Driver #2 SAR, Lap 10 at `161.860s`) and offering sensitivity toggles on Lap Time and Tire pages.
        3. **Telemetry Aggregation:** Resamples high-frequency telemetry (5s–60s windows) for readable full-session traces without discarding underlying distribution stats.
        4. **Conservative DRS Classification:** Distinguishes confirmed active (`10, 12, 14`), confirmed inactive (`0, 1`), eligible/detected (`8`), and indeterminate (`2, 3`) states rather than silently merging unknown codes into OFF.
        5. **Neutral Gear Separation:** Excludes Gear `0` (neutral/stationary) from numbered gear comparisons (`1–8`) while reporting it explicitly.
        6. **Tire-to-Lap Matching:** Joins stint lap ranges (`lap_start` to `lap_end`) onto valid laps and validates against duplicate overlapping assignments.
        """
    )

    render_section_heading("DATASET LIMITATIONS & CAVEATS")
    render_callout(
        "• <strong>Tire Compounds:</strong> Only <code>HARD</code> and <code>SOFT</code> compounds exist in the collected dataset. "
        "No <code>MEDIUM</code> compound data is present or synthesized.<br>"
        "• <strong>Descriptive Comparisons:</strong> Tire compound averages are <em>not</em> controlled experiments — "
        "fuel load, track evolution, stint length, and race incidents affect raw means. Correlation does not prove causation.<br>"
        "• <strong>161.860s Outlier Lap:</strong> Logan Sargeant's (#2) Lap 10 (`S1: 83.300s`, `SOFT`) heavily skews SOFT and SAR averages.<br>"
        "• <strong>Single-Driver Car Telemetry:</strong> High-frequency car telemetry (throttle, brake, RPM, gear, DRS) is present only for Max Verstappen (#1). "
        "Multi-driver speed comparisons use lap-record speed traps (<code>i1_speed</code>, <code>i2_speed</code>, <code>st_speed</code>).<br>"
        "• <strong>Pre-Race Telemetry Window:</strong> Telemetry starts at <code>14:03:43 UTC</code> before the <code>15:03:42 UTC</code> race start, "
        "including stationary grid/garage samples.<br>"
        "• <strong>Brake Channel:</strong> The recorded <code>brake</code> field is a binary on/off signal (<code>0</code> or <code>100</code>), "
        "not actual hydraulic brake pressure.<br>"
        "• <strong>Gear Counts:</strong> Telemetry is asynchronously sampled; sample count does not equal exact time spent in a gear.<br>"
        "• <strong>Pit-Stop Timestamps:</strong> Exact pit-lane stop durations and pit-entry timestamps are not present in the available CSVs; "
        "Race Strategy shows stint boundaries and lap-level transitions supported by the data.",
        variant="warn",
    )

    render_section_heading("PROJECT STRUCTURE")
    st.code(
        """F1_Race_Engineering_Command_Centre/
├── .streamlit/
│   └── config.toml                 # Dark motorsport Streamlit theme
├── dashboards/                     # Integrated Streamlit application modules
│   ├── config.py                   # Palette, driver metadata, DRS mapping
│   ├── data_loader.py              # Cached CSV loaders & schema checks
│   ├── components.py               # Reusable UI components & CSS
│   ├── charts.py                   # Shared dark Plotly layout helpers
│   └── pages/                      # 12 dedicated navigation pages
├── data/
│   ├── raw/                        # Original OpenF1 CSV downloads (gitignored)
│   └── processed/                  # Cleaned & precomputed CSVs used by the app
├── src/                            # Standalone analysis scripts (preserved)
├── assets/                         # Legacy static HTML dashboards (preserved)
├── main.py                         # Primary Streamlit entry point
├── requirements.txt                # Python dependencies
├── README.md                       # Project documentation & deployment guide
└── .gitignore                      # Git exclusions""",
        language="text",
    )
