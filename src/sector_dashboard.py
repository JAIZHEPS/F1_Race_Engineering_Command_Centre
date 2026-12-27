
import pandas as pd
import plotly.express as px
from pathlib import Path

df = pd.read_csv("data/processed/driver_sector_performance.csv")

driver_names = {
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

df["driver"] = df["driver_number"].map(driver_names)

sectors = {
    "Sector 1": "duration_sector_1",
    "Sector 2": "duration_sector_2",
    "Sector 3": "duration_sector_3"
}

charts = []

for sector_name, column in sectors.items():
    sector_data = df.sort_values(by=column).copy()

    fig = px.bar(
        sector_data,
        x=column,
        y="driver",
        orientation="h",
        title=sector_name,
        labels={
            column: "Average Time (seconds)",
            "driver": "Driver"
        },
        hover_data={"driver_number": True}
    )

    fig.update_layout(
        template="plotly_dark",
        height=600,
        margin=dict(l=60, r=40, t=70, b=50),
        yaxis=dict(autorange="reversed"),
        xaxis=dict(showgrid=True, gridcolor="#303744"),
        font=dict(family="Arial", size=13),
        paper_bgcolor="#111827",
        plot_bgcolor="#111827"
    )

    fig.update_traces(marker_color="#00D2BE")

    charts.append(
        fig.to_html(
            full_html=False,
            include_plotlyjs=False,
            config={"responsive": True}
        )
    )

fastest = {
    sector_name: df.loc[df[column].idxmin()]
    for sector_name, column in sectors.items()
}

html = f"""
<!DOCTYPE html>
<html>
<head>
    <title>F1 Sector Performance</title>
    <script src="https://cdn.plot.ly/plotly-3.0.1.min.js"></script>
    <style>
        * {{
            box-sizing: border-box;
        }}

        body {{
            margin: 0;
            padding: 30px;
            background: #0b1120;
            color: #f1f5f9;
            font-family: Arial, sans-serif;
        }}

        .container {{
            width: 100%;
            max-width: 1700px;
            margin: auto;
        }}

        h1 {{
            font-size: 30px;
            margin-bottom: 8px;
        }}

        .subtitle {{
            color: #94a3b8;
            margin-bottom: 30px;
        }}

        .cards {{
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin-bottom: 25px;
        }}

        .card {{
            background: #172033;
            padding: 24px;
            border-radius: 12px;
            border: 1px solid #29364d;
        }}

        .card h3 {{
            color: #94a3b8;
            font-size: 14px;
            margin-top: 0;
        }}

        .driver {{
            font-size: 28px;
            font-weight: bold;
            color: #00D2BE;
        }}

        .time {{
            color: #cbd5e1;
            margin-top: 8px;
        }}

        .panel {{
            background: #111827;
            border: 1px solid #29364d;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 25px;
            width: 100%;
        }}

        .chart {{
            width: 100%;
        }}

        .chart .plotly-graph-div,
        .chart .js-plotly-plot,
        .chart .plot-container,
        .chart .svg-container {{
            width: 100% !important;
        }}

        @media (max-width: 800px) {{
            .cards {{
                grid-template-columns: 1fr;
            }}

            body {{
                padding: 15px;
            }}
        }}
    </style>
</head>

<body>
<div class="container">

    <h1>F1 SECTOR PERFORMANCE</h1>
    <p class="subtitle">
        Bahrain Grand Prix 2024 | Driver Sector Comparison
    </p>

    <div class="cards">
"""

for sector_name, row in fastest.items():
    column = sectors[sector_name]
    html += f"""
        <div class="card">
            <h3>FASTEST {sector_name.upper()}</h3>
            <div class="driver">{row['driver']}</div>
            <div class="time">{row[column]:.3f} seconds</div>
        </div>
    """

html += """
    </div>
"""

for sector_name, chart in zip(sectors.keys(), charts):
    html += f"""
    <div class="panel">
        <h2>{sector_name} Comparison</h2>
        <div class="chart">
            {chart}
        </div>
    </div>
    """

html += """
</div>

<script>
    window.addEventListener("load", function() {
        document.querySelectorAll(".chart .plotly-graph-div").forEach(
            function(chart) {
                Plotly.Plots.resize(chart);
            }
        );
    });

    window.addEventListener("resize", function() {
        document.querySelectorAll(".chart .plotly-graph-div").forEach(
            function(chart) {
                Plotly.Plots.resize(chart);
            }
        );
    });
</script>

</body>
</html>
"""

output_path = Path("assets/sector_performance_dashboard.html")
output_path.parent.mkdir(parents=True, exist_ok=True)
output_path.write_text(html, encoding="utf-8")

print("Sector Performance Dashboard generated successfully!")
print(f"Saved to: {output_path}")
