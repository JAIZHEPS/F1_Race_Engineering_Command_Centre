
import pandas as pd
import plotly.express as px
from pathlib import Path

file_path = "data/processed/bahrain_2024_laps_cleaned.csv"

df = pd.read_csv(file_path)

valid_laps = df[
    (df["lap_duration"].notna()) &
    (df["lap_duration"] > 0) &
    (df["is_pit_out_lap"] == False)
].copy()

fastest_lap = valid_laps.loc[
    valid_laps["lap_duration"].idxmin()
]

average_lap = valid_laps["lap_duration"].mean()
slowest_lap = valid_laps["lap_duration"].max()

average_sector_1 = valid_laps["duration_sector_1"].mean()
average_sector_2 = valid_laps["duration_sector_2"].mean()
average_sector_3 = valid_laps["duration_sector_3"].mean()

print("LAP TIME ANALYSIS")
print("-------------------")

print("\nValid Lap Records:", len(valid_laps))

print("\nFastest Lap:")
print("Driver Number:", fastest_lap["driver_number"])
print("Lap Number:", fastest_lap["lap_number"])
print("Lap Time:", round(fastest_lap["lap_duration"], 3), "seconds")

print("\nAverage Lap Time:", round(average_lap, 3), "seconds")
print("Slowest Lap:", round(slowest_lap, 3), "seconds")

print("\nAVERAGE SECTOR TIMES")
print("Sector 1:", round(average_sector_1, 3), "seconds")
print("Sector 2:", round(average_sector_2, 3), "seconds")
print("Sector 3:", round(average_sector_3, 3), "seconds")

driver_analysis = valid_laps.groupby("driver_number").agg(
    fastest_lap=("lap_duration", "min"),
    average_lap=("lap_duration", "mean"),
    slowest_lap=("lap_duration", "max"),
    total_laps=("lap_number", "count")
).reset_index()

driver_analysis = driver_analysis.sort_values(
    by="average_lap"
).reset_index(drop=True)

driver_analysis.to_csv(
    "data/processed/driver_lap_performance.csv",
    index=False
)

print("\nDRIVER PERFORMANCE ANALYSIS")
print("-----------------------------")
print(driver_analysis.round(3).to_string(index=False))

print("\nDriver analysis saved successfully!")

driver_codes = {
    1: "VER",
    11: "PER",
    55: "SAI",
    16: "LEC",
    63: "RUS",
    4: "NOR",
    44: "HAM",
    81: "PIA",
    14: "ALO",
    27: "HUL",
    18: "STR",
    10: "GAS",
    24: "ZHO",
    20: "MAG",
    22: "TSU",
    3: "RIC",
    23: "ALB",
    77: "BOT",
    31: "OCO",
    2: "SAR"
}

driver_analysis["driver_code"] = (
    driver_analysis["driver_number"]
    .astype(int)
    .map(driver_codes)
    .fillna(driver_analysis["driver_number"].astype(str))
)

total_drivers = len(driver_analysis)
total_valid_laps = int(driver_analysis["total_laps"].sum())

best_driver = driver_analysis.iloc[0]

fastest_driver = driver_analysis.loc[
    driver_analysis["fastest_lap"].idxmin()
]

overall_average = valid_laps["lap_duration"].mean()

# DRIVER CHARTS WITH PAGINATION

chart_data = driver_analysis.sort_values(
    by="average_lap",
    ascending=True
).reset_index(drop=True)

drivers_per_page = 10

total_pages = max(
    1,
    (len(chart_data) + drivers_per_page - 1) // drivers_per_page
)


def create_driver_chart(data, chart_id):

    fig = px.bar(
        data,
        x="average_lap",
        y="driver_code",
        orientation="h",
        color="average_lap",
        custom_data=["driver_number", "total_laps"],
        color_continuous_scale=[
            "#00e676",
            "#00bcd4",
            "#3b82f6",
            "#8b5cf6"
        ]
    )

    fig.update_traces(
        marker_line_width=0,
        hovertemplate=(
            "<b>%{y}</b>"
            "<br>Driver Number: #%{customdata[0]}"
            "<br>Average Lap: %{x:.3f}s"
            "<br>Valid Laps: %{customdata[1]}"
            "<extra></extra>"
        )
    )

    fig.update_layout(
        template="plotly_dark",
        height=520,
        autosize=True,
        showlegend=False,
        coloraxis_showscale=False,
        paper_bgcolor="#111827",
        plot_bgcolor="#111827",
        font=dict(
            family="Arial",
            size=13,
            color="#e5e7eb"
        ),
        margin=dict(
            l=55,
            r=35,
            t=20,
            b=55
        ),
        bargap=0.35,
        xaxis=dict(
            title="Average Lap Time (seconds)",
            gridcolor="#263244",
            zeroline=False,
            automargin=True
        ),
        yaxis=dict(
            title="",
            gridcolor="rgba(0,0,0,0)",
            automargin=True,
            tickfont=dict(
                size=13,
                color="#e5e7eb"
            ),
            categoryorder="array",
            categoryarray=data["driver_code"].tolist()
        )
    )

    return fig.to_html(
        full_html=False,
        include_plotlyjs=False,
        div_id=chart_id,
        config={
            "responsive": True,
            "displayModeBar": False
        }
    )


chart_pages = []

for page_number in range(total_pages):

    start = page_number * drivers_per_page
    end = start + drivers_per_page

    page_data = chart_data.iloc[start:end]

    chart_id = f"driver-chart-{page_number + 1}"

    chart_html = create_driver_chart(
        page_data,
        chart_id
    )

    display_style = "block" if page_number == 0 else "none"

    chart_pages.append(
        f'<div id="page-{page_number + 1}" '
        f'class="chart-page" style="display:{display_style};">'
        f'{chart_html}'
        f'</div>'
    )

chart_pages_html = "\n".join(chart_pages)

# DASHBOARD HTML

html = f"""
<!DOCTYPE html>
<html>
<head>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>Driver Performance Analytics</title>

<script src="https://cdn.plot.ly/plotly-3.0.1.min.js"></script>

<style>

* {{
    box-sizing: border-box;
}}

body {{
    margin: 0;
    padding: 35px;
    background: #080d18;
    color: #ffffff;
    font-family: Arial, sans-serif;
}}

.container {{
    width: 100%;
    max-width: 1700px;
    margin: 0 auto;
}}

.header {{
    margin-bottom: 35px;
}}

.header h1 {{
    font-size: 32px;
    margin: 0 0 10px;
    letter-spacing: 1px;
}}

.header p {{
    color: #9ca3af;
    font-size: 15px;
    margin: 0;
}}

.kpi-grid {{
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
    margin-bottom: 30px;
}}

.card {{
    background: #111827;
    padding: 25px;
    border-radius: 14px;
    border: 1px solid #263244;
    min-width: 0;
}}

.card p {{
    color: #9ca3af;
    font-size: 13px;
    margin: 0;
}}

.card h2 {{
    font-size: 29px;
    margin: 15px 0;
}}

.green {{
    color: #00e676;
}}

.blue {{
    color: #60a5fa;
}}

.orange {{
    color: #ffb74d;
}}

.purple {{
    color: #c084fc;
}}

.panel {{
    width: 100%;
    min-width: 0;
    background: #111827;
    padding: 28px;
    border-radius: 14px;
    border: 1px solid #263244;
    margin-bottom: 30px;
}}

.panel h2 {{
    margin: 0 0 20px;
    font-size: 21px;
}}

.chart {{
    width: 100%;
    min-width: 0;
}}

.chart .plotly-graph-div,
.chart .js-plotly-plot,
.chart .plot-container,
.chart .svg-container {{
    width: 100% !important;
    max-width: 100% !important;
}}

.pagination {{
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 25px;
    margin-top: 25px;
}}

.pagination button {{
    background: #1f2937;
    color: #ffffff;
    border: 1px solid #374151;
    padding: 12px 22px;
    border-radius: 8px;
    font-size: 14px;
    cursor: pointer;
    transition: 0.2s;
}}

.pagination button:hover:not(:disabled) {{
    background: #00bcd4;
    color: #080d18;
}}

.pagination button:disabled {{
    opacity: 0.35;
    cursor: not-allowed;
}}

#pageInfo {{
    color: #9ca3af;
    font-size: 14px;
}}

.sector-grid {{
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
}}

.sector-card {{
    background: #111827;
    border: 1px solid #263244;
    padding: 22px;
    border-radius: 14px;
}}

.sector-card p {{
    color: #9ca3af;
    font-size: 13px;
    margin: 0 0 12px;
}}

.sector-card h3 {{
    font-size: 25px;
    margin: 0;
}}

.footer {{
    text-align: center;
    color: #6b7280;
    font-size: 12px;
    padding: 20px;
}}

@media(max-width: 1000px) {{
    .kpi-grid {{
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }}
}}

@media(max-width: 650px) {{
    body {{
        padding: 15px;
    }}

    .header h1 {{
        font-size: 24px;
    }}

    .kpi-grid,
    .sector-grid {{
        grid-template-columns: 1fr;
    }}

    .panel {{
        padding: 15px;
    }}

    .pagination {{
        gap: 10px;
    }}

    .pagination button {{
        padding: 10px 14px;
    }}
}}

</style>

</head>

<body>

<div class="container">

    <div class="header">
        <h1>DRIVER PERFORMANCE ANALYTICS</h1>
        <p>2024 Bahrain Grand Prix | Race Lap Comparison</p>
    </div>

    <div class="kpi-grid">

        <div class="card">
            <p>FASTEST AVERAGE DRIVER</p>
            <h2 class="green">#{int(best_driver["driver_number"])}</h2>
            <p>{best_driver["average_lap"]:.3f} seconds average</p>
        </div>

        <div class="card">
            <p>FASTEST SINGLE LAP</p>
            <h2 class="blue">{fastest_driver["fastest_lap"]:.3f}s</h2>
            <p>Driver #{int(fastest_driver["driver_number"])}</p>
        </div>

        <div class="card">
            <p>DRIVERS ANALYSED</p>
            <h2 class="orange">{total_drivers}</h2>
            <p>Race participants</p>
        </div>

        <div class="card">
            <p>VALID LAP RECORDS</p>
            <h2 class="purple">{total_valid_laps:,}</h2>
            <p>Across all drivers</p>
        </div>

    </div>

    <div class="panel">

        <h2>Driver Average Lap Time Comparison</h2>

        {chart_pages_html}

        <div class="pagination">

            <button id="prevBtn" onclick="changePage(-1)" disabled>
                ← Previous
            </button>

            <span id="pageInfo">Page 1 of {total_pages}</span>

            <button id="nextBtn" onclick="changePage(1)"
                {"disabled" if total_pages <= 1 else ""}>
                Next →
            </button>

        </div>

    </div>

    <div class="panel">

        <h2>Sector Performance Overview</h2>

        <div class="sector-grid">

            <div class="sector-card">
                <p>AVERAGE SECTOR 1</p>
                <h3 class="green">{average_sector_1:.3f}s</h3>
            </div>

            <div class="sector-card">
                <p>AVERAGE SECTOR 2</p>
                <h3 class="blue">{average_sector_2:.3f}s</h3>
            </div>

            <div class="sector-card">
                <p>AVERAGE SECTOR 3</p>
                <h3 class="orange">{average_sector_3:.3f}s</h3>
            </div>

        </div>

    </div>

    <div class="footer">
        F1 RACE ENGINEERING COMMAND CENTRE | LAP TIME ANALYTICS
    </div>

</div>

<script>

let currentPage = 1;
const totalPages = {total_pages};

function changePage(direction) {{

    const nextPage = currentPage + direction;

    if (nextPage < 1 || nextPage > totalPages) {{
        return;
    }}

    document.getElementById(
        "page-" + currentPage
    ).style.display = "none";

    currentPage = nextPage;

    const activePage = document.getElementById(
        "page-" + currentPage
    );

    activePage.style.display = "block";

    document.getElementById("pageInfo").textContent =
        "Page " + currentPage + " of " + totalPages;

    document.getElementById("prevBtn").disabled =
        currentPage === 1;

    document.getElementById("nextBtn").disabled =
        currentPage === totalPages;

    const plot = activePage.querySelector(".js-plotly-plot");

    if (plot) {{
        Plotly.Plots.resize(plot);
    }}
}}

window.addEventListener("load", function() {{

    document.querySelectorAll(".js-plotly-plot").forEach(function(chart) {{
        Plotly.Plots.resize(chart);
    }});

}});

window.addEventListener("resize", function() {{

    const activePage = document.getElementById(
        "page-" + currentPage
    );

    const plot = activePage.querySelector(".js-plotly-plot");

    if (plot) {{
        Plotly.Plots.resize(plot);
    }}

}});

</script>

</body>
</html>
"""

output_path = Path("assets/driver_lap_performance_dashboard.html")

output_path.parent.mkdir(
    parents=True,
    exist_ok=True
)

output_path.write_text(
    html,
    encoding="utf-8"
)

print("\nDRIVER PERFORMANCE DASHBOARD GENERATED SUCCESSFULLY!")
print("Total Drivers:", total_drivers)
print("Drivers Per Screen:", drivers_per_page)
print("Total Screens:", total_pages)
print("Total Valid Laps:", total_valid_laps)
print("Saved to:", output_path)
