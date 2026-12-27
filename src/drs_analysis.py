
import pandas as pd
import plotly.express as px
from pathlib import Path

file_path = "data/processed/verstappen_2024_bahrain_telemetry_cleaned.csv"

df = pd.read_csv(file_path)

drs_on = df["drs"].isin([10, 12, 14]).sum()
drs_off = df["drs"].isin([0, 1]).sum()
drs_eligible = (df["drs"] == 8).sum()
unknown = df["drs"].isin([2, 3]).sum()

total_records = len(df)

drs_summary = pd.DataFrame({
    "DRS Status": ["DRS ON", "DRS OFF", "Eligible", "Unknown"],
    "Samples": [drs_on, drs_off, drs_eligible, unknown]
})

fig = px.bar(
    drs_summary,
    x="DRS Status",
    y="Samples",
    color="DRS Status",
    text="Samples",
    color_discrete_map={
        "DRS ON": "#00e676",
        "DRS OFF": "#ff5252",
        "Eligible": "#ffc107",
        "Unknown": "#9e9e9e"
    }
)

fig.update_traces(
    textposition="outside",
    textfont_size=14
)

fig.update_layout(
    template="plotly_dark",
    height=480,
    autosize=True,
    showlegend=False,
    margin=dict(l=40, r=40, t=40, b=40),
    paper_bgcolor="#111827",
    plot_bgcolor="#111827",
    font=dict(family="Arial", size=14, color="#e5e7eb"),
    xaxis_title="DRS Status",
    yaxis_title="Telemetry Samples"
)

chart_html = fig.to_html(
    full_html=False,
    include_plotlyjs=False,
    config={"responsive": True, "displayModeBar": False}
)

html = f"""
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>DRS Usage Dashboard</title>
<script src="https://cdn.plot.ly/plotly-3.0.1.min.js"></script>

<style>
* {{ box-sizing: border-box; }}

body {{
    margin: 0;
    padding: 35px;
    background: #080d18;
    color: white;
    font-family: Arial, sans-serif;
}}

.container {{
    max-width: 1500px;
    margin: auto;
}}

.header {{ margin-bottom: 35px; }}

.header h1 {{
    font-size: 32px;
    margin-bottom: 8px;
}}

.header p {{ color: #9ca3af; }}

.kpi-grid {{
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 30px;
}}

.card {{
    background: #111827;
    padding: 25px;
    border-radius: 14px;
    border: 1px solid #263244;
}}

.card p {{
    color: #9ca3af;
    font-size: 14px;
}}

.card h2 {{
    font-size: 30px;
    margin: 12px 0;
}}

.green {{ color: #00e676; }}
.red {{ color: #ff5252; }}
.yellow {{ color: #ffc107; }}
.grey {{ color: #9e9e9e; }}

.panel {{
    background: #111827;
    padding: 25px;
    border-radius: 14px;
    border: 1px solid #263244;
}}

.panel h2 {{
    font-size: 20px;
    margin-top: 0;
}}

.chart {{ width: 100%; }}

@media(max-width: 900px) {{
    .kpi-grid {{ grid-template-columns: repeat(2, 1fr); }}
}}

@media(max-width: 550px) {{
    body {{ padding: 15px; }}
    .kpi-grid {{ grid-template-columns: 1fr; }}
}}
</style>
</head>

<body>
<div class="container">

<div class="header">
    <h1>DRS USAGE ANALYTICS</h1>
    <p>2024 Bahrain Grand Prix | Max Verstappen | Race Telemetry</p>
</div>

<div class="kpi-grid">

<div class="card">
    <p>DRS ON SAMPLES</p>
    <h2 class="green">{drs_on:,}</h2>
    <p>{drs_on / total_records * 100:.2f}% of records</p>
</div>

<div class="card">
    <p>DRS OFF SAMPLES</p>
    <h2 class="red">{drs_off:,}</h2>
    <p>{drs_off / total_records * 100:.2f}% of records</p>
</div>

<div class="card">
    <p>DRS ELIGIBLE SAMPLES</p>
    <h2 class="yellow">{drs_eligible:,}</h2>
    <p>{drs_eligible / total_records * 100:.2f}% of records</p>
</div>

<div class="card">
    <p>UNKNOWN SAMPLES</p>
    <h2 class="grey">{unknown:,}</h2>
    <p>{unknown / total_records * 100:.2f}% of records</p>
</div>

</div>

<div class="panel">
    <h2>DRS State Distribution</h2>
    <div class="chart">
        {chart_html}
    </div>
</div>

</div>
</body>
</html>
"""

output_path = Path("assets/drs_usage_dashboard.html")
output_path.parent.mkdir(parents=True, exist_ok=True)
output_path.write_text(html, encoding="utf-8")

print("DRS DASHBOARD GENERATED SUCCESSFULLY!")
print("Total Records:", total_records)
print("DRS ON:", drs_on)
print("DRS OFF:", drs_off)
print("DRS Eligible:", drs_eligible)
print("Unknown:", unknown)
print("Saved to:", output_path)
