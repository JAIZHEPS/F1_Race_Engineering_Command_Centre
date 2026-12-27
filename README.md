# 🏁 F1 Race Engineering Command Centre

An integrated, dark-themed **Formula 1 race engineering analytics web application** built with **Streamlit**, **Plotly**, **Pandas**, and **NumPy** using real historical race data from the **2024 Bahrain Grand Prix** via the **OpenF1 API** (`session_key = 9472`).

Designed to resemble a modern Formula 1 pit-wall command centre, the platform brings together driver performance, high-frequency telemetry, lap & sector timing, tire compound analysis, and race stint strategy inside a single cohesive application.

---

## ⚡ Quick Launch — React Pit-Wall Command Centre (v2.0)

The project now includes a **React 19 + TypeScript + Vite + Tailwind CSS + Recharts** multi-frame pit-wall UI powered by a **Python Starlette + Uvicorn REST API** (`api/server.py`), alongside the preserved Streamlit app (`main.py`).

**Multi-Frame Layouts:**
- **Broadcast Frame** — Live Timing Tower rail (`P1`–`P20`) + primary monitor + bottom telemetry ticker
- **Single Frame** — Focused full-width deep-dive monitor
- **Dual Split** — Two independent side-by-side monitors with per-frame feed switchers & maximize toggle
- **Quad 2×2 Wall** — Four simultaneous pit-wall monitors (e.g., Speed, Strategy, Tires, Comparison)

**Run the React Command Centre:**
```powershell
.\start_command_centre.ps1
# OR:
.\venv\Scripts\python.exe api/server.py
```
Open **http://localhost:8000** in your browser.

---

## ✨ Features (12 Integrated Sections)

| # | Section | Key Capabilities |
|---|---------|------------------|
| 1 | **Overview** | Event metadata, field KPIs (drivers, laps, telemetry samples, fastest lap), driver pace overview & tire distribution |
| 2 | **Driver Performance** | Fastest, average, slowest, and valid lap counts with team/driver filters, metric selector, pace consistency scatter, and sortable table |
| 3 | **Speed Analysis** | Max/avg/min speed & RPM for Max Verstappen (#1), full-session vs. moving-only filter, configurable time aggregation (5s–60s), speed histogram & RPM correlation |
| 4 | **Throttle & Brake Analysis** | Average throttle, full-throttle & brake-active frequencies, aggregated session traces, throttle-band profile, and explicit binary brake-signal note |
| 5 | **Gear Analysis** | Max gear, most recorded gear, neutral (Gear 0) separation, gear distribution & speed-envelope charts, sample-count caveat |
| 6 | **DRS Analysis** | Conservative DRS state mapping distinguishing confirmed ON (`10, 12, 14`), OFF (`0, 1`), Eligible (`8`), and Unknown (`2, 3`) states + log-scale view & timeline |
| 7 | **Lap Time Analysis** | Valid lap filtering, paginated driver ranking (**10 drivers per page**), fastest lap comparison, field pace evolution, and **161.860s outlier toggle** |
| 8 | **Sector Analysis** | Sector 1, Sector 2, and Sector 3 driver rankings, fastest driver cards, stacked composite chart, and full driver-wise sector table |
| 9 | **Tire Performance** | Descriptive HARD vs. SOFT analysis, distribution donut, driver-wise delta chart, lap-number progression, stint-wise pace, and outlier sensitivity toggle |
| 10 | **Race Strategy** | Full-field Gantt-style stint sequence map, compound frequency, stint length boxplots, lap-boundary transitions, and strategy summary table |
| 11 | **Driver Comparison** | Multi-driver head-to-head comparison (2+ drivers) across lap times, lap-by-lap traces, sectors, tire compounds, and speed-trap telemetry (`i1_speed`, `i2_speed`, `st_speed`) |
| 12 | **About Project** | Project objective, data provenance, methodology, analytical caveats, technology stack, and repository structure |

---

## 📸 Screenshots

> *Add screenshots after running locally (`streamlit run main.py`):*
> - `Overview` — Event KPIs, driver average pace & tire distribution
> - `Race Strategy` — Full-field Gantt tire stint timeline
> - `Speed & Telemetry` — Verstappen speed, throttle/brake, gear & DRS analytics
> - `Driver Comparison` — Multi-driver head-to-head comparison

---

## 🛠️ Technology Stack

- **Language:** Python 3.14.4
- **Web Framework:** Streamlit
- **Interactive Charts:** Plotly
- **Data Engineering:** Pandas, NumPy
- **Additional Libraries:** Matplotlib, Requests, FastF1 *(optional; no paid F1TV credentials required)*
- **Data Source:** [OpenF1 API](https://api.openf1.org/v1/) (`session_key = 9472`, historical Race session)

---

## 📊 Data Source & Scope

All analytics operate on pre-processed local CSV datasets in `data/processed/` derived from the **2024 Bahrain Grand Prix Race** (`2 March 2024`, Bahrain International Circuit):

- **20 drivers** · **1,129 total lap records** (1,086 valid non-pit-out laps matched to tire stints)
- **34,819 telemetry records** for **Max Verstappen (#1 VER)**
- **63 tire stint records** covering compounds, lap start/end, and starting tyre age

> **No live API calls occur when switching pages.** Data is loaded once and cached in memory via `@st.cache_data`.

### Key Analytical Limitations & Caveats

- **Tire Compounds:** Only `HARD` and `SOFT` compounds are present in the collected stint data — no `MEDIUM` compound data exists or is fabricated.
- **Descriptive Tire Comparisons:** Raw compound averages are *not* controlled A/B tests (fuel load, track evolution, stint length, and race position differ). Correlation does not prove causation.
- **Outlier Lap (161.860s):** Logan Sargeant (#2 SAR), Lap 10 (`S1: 83.300s`, `SOFT`) is an extreme valid-lap outlier that inflates raw SOFT and SAR averages. Toggles are provided on *Lap Time Analysis* and *Tire Performance* to inspect metrics with and without it.
- **Single-Driver Car Telemetry:** High-frequency telemetry (`speed`, `throttle`, `brake`, `rpm`, `n_gear`, `drs`) is available for Max Verstappen (#1) only. Multi-driver comparisons use lap-record speed traps (`i1_speed`, `i2_speed`, `st_speed`).
- **Pre-Race Telemetry Window:** Telemetry spans `14:03:43–16:39:15 UTC`, including stationary pre-race grid/garage samples prior to the `15:03:42 UTC` race start.
- **Brake Signal:** The `brake` channel is a binary recorded switch (`0` or `100`), **not** hydraulic brake pressure.
- **Gear Counts:** Sample counts do **not** equal exact time spent in a gear due to asynchronous sampling. Neutral gear (`0`) is excluded from numbered gear (`1–8`) comparisons and reported separately.
- **DRS Codes:** Unknown codes (`2, 3`) are preserved explicitly as *Unknown / Indeterminate*, not silently classified as `OFF`.
- **Pit-Stop Timestamps:** Exact pit-lane stop durations/timestamps are absent from the CSVs; *Race Strategy* reports stint lap boundaries and transitions supported by the data.

---

## 📁 Project Structure

```text
F1_Race_Engineering_Command_Centre/
├── .streamlit/
│   └── config.toml                 # Dark F1 engineering Streamlit theme
├── dashboards/
│   ├── __init__.py
│   ├── config.py                   # Palette, driver metadata, DRS mapping
│   ├── data_loader.py              # Cached CSV loaders with schema checks
│   ├── components.py               # Reusable CSS, KPI cards, headers, callouts
│   ├── charts.py                   # Shared dark Plotly layout helpers
│   └── pages/                      # 12 modular page views
│       ├── overview.py
│       ├── driver_performance.py
│       ├── speed_analysis.py
│       ├── throttle_brake.py
│       ├── gear_analysis.py
│       ├── drs_analysis.py
│       ├── lap_time_analysis.py
│       ├── sector_analysis.py
│       ├── tire_performance.py
│       ├── race_strategy.py
│       ├── driver_comparison.py
│       └── about_project.py
├── data/
│   ├── raw/                        # Raw OpenF1 downloads (excluded via .gitignore)
│   └── processed/                  # Cleaned & precomputed CSVs used by the app
├── src/                            # Original standalone analysis scripts (preserved)
├── assets/                         # Previously generated static HTML dashboards (preserved)
├── main.py                         # Primary Streamlit application entry point
├── requirements.txt                # Python dependencies
├── README.md                       # Documentation & deployment guide
└── .gitignore                      # Git exclusions
```

---

## 🚀 Local Setup & Execution

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/F1_Race_Engineering_Command_Centre.git
cd F1_Race_Engineering_Command_Centre
```

### 2. Create & Activate a Virtual Environment

**Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
streamlit run main.py
```

The app will open in your browser at `http://localhost:8501`.

---

## ☁️ Deploying to Streamlit Community Cloud

1. Push this repository to GitHub (make sure `data/processed/` is **committed** — total size is under ~3 MB — while `venv/`, `data/raw/`, and `data/fastf1_cache/` remain excluded via `.gitignore`).
2. Sign in to [Streamlit Community Cloud](https://share.streamlit.io/) and click **New app**.
3. Select your repository, branch (`main`), and set **Main file path** to `main.py`.
4. Click **Deploy**. No API keys or secrets are required.

> **Note:** On Streamlit Community Cloud (where `data/raw/` is excluded), the **Race Strategy** page automatically derives the exact 63-stint table from `data/processed/tire_lap_performance.csv` with no loss of functionality.

---

## 🔮 Future Improvements

- Multi-race & multi-season selector using cached OpenF1 session pulls
- Full car telemetry ingestion for additional drivers to enable direct telemetry overlays
- Interactive tire degradation regression models (fuel-corrected lap time curves)
- FastF1 track-map visualization with speed/gear color-coded sectors (no paid credentials needed)
- Automated data validation checks and unit tests (pytest)
