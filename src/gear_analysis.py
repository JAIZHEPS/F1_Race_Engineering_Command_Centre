
import pandas as pd
import plotly.graph_objects as go
from pathlib import Path

file_path = "data/processed/verstappen_2024_bahrain_telemetry_cleaned.csv"

df = pd.read_csv(file_path)

df["date"] = pd.to_datetime(
    df["date"],
    format="mixed",
    utc=True
)

df = df.sort_values("date")

gear_counts = df["n_gear"].value_counts().sort_index()

gear_data = gear_counts[
    (gear_counts.index >= 1) &
    (gear_counts.index <= 8)
]

total_records = len(df)
max_gear = int(gear_data.index.max())
most_used_gear = int(gear_data.idxmax())
most_used_count = int(gear_data.max())
zero_gear_samples = int((df["n_gear"] == 0).sum())

fig = go.Figure()

fig.add_trace(
    go.Bar(
        x=[f"GEAR {gear}" for gear in gear_data.index],
        y=gear_data.values,
        marker=dict(
            color=[
                "#64748B",
                "#64748B",
                "#64748B",
                "#64748B",
                "#64748B",
                "#64748B",
                "#EF3340",
                "#EF3340"
            ],
            line=dict(width=0)
        ),
        text=gear_data.values,
        textposition="outside",
        hovertemplate="Gear: %{x}<br>Samples: %{y:,}<extra></extra>"
    )
)

fig.update_layout(
    template="plotly_dark",
    paper_bgcolor="#111B29",
    plot_bgcolor="#111B29",
    height=500,
    autosize=True,
    margin=dict(l=65, r=35, t=40, b=65),
    font=dict(
        family="Arial",
        color="#DCE3EC"
    ),
    showlegend=False,
    xaxis=dict(
        title="GEAR POSITION",
        showgrid=False
    ),
    yaxis=dict(
        title="NUMBER OF TELEMETRY SAMPLES",
        gridcolor="#283448",
        rangemode="tozero"
    )
)

chart_html = fig.to_html(
    full_html=False,
    include_plotlyjs=False,
    config={
        "responsive": True,
        "displaylogo": False
    }
)

html = """
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script src="https://cdn.plot.ly/plotly-3.0.1.min.js"></script>

<title>F1 Gear Analysis Dashboard</title>

<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    padding: 30px 4%;
    background: #080D14;
    color: #F1F5F9;
    font-family: Arial, sans-serif;
}

.brand {
    color: #EF3340;
    font-size: 12px;
    font-weight: bold;
    letter-spacing: 3px;
}

h1 {
    font-size: 27px;
    margin: 12px 0 7px;
}

.subtitle {
    color: #94A3B8;
    font-size: 13px;
}

.section-title {
    color: #94A3B8;
    font-size: 12px;
    letter-spacing: 2px;
    margin: 35px 0 15px;
}

.metrics {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 18px;
}

.metric {
    background: #111B29;
    border: 1px solid #253448;
    border-radius: 9px;
    padding: 23px;
    min-height: 120px;
}

.metric-label {
    color: #94A3B8;
    font-size: 11px;
    letter-spacing: 1px;
    margin-bottom: 18px;
}

.metric-value {
    font-size: 27px;
    font-weight: bold;
}

.panel {
    background: #111B29;
    border: 1px solid #253448;
    border-radius: 10px;
    padding: 22px;
    width: 100%;
}

.panel-heading {
    font-size: 14px;
    font-weight: bold;
    letter-spacing: 1.5px;
    margin-bottom: 8px;
}

.description {
    color: #94A3B8;
    font-size: 12px;
    margin-bottom: 15px;
}

.chart {
    width: 100%;
}

.footer {
    text-align: center;
    color: #64748B;
    font-size: 11px;
    padding: 25px 0;
}

@media(max-width: 850px) {
    .metrics {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media(max-width: 500px) {
    body {
        padding: 20px 12px;
    }

    .metrics {
        gap: 9px;
    }

    .metric {
        padding: 14px;
    }

    .metric-value {
        font-size: 22px;
    }

    h1 {
        font-size: 21px;
    }
}
</style>
</head>

<body>

<div class="brand">F1 / RACE ENGINEERING</div>

<h1>GEARBOX PERFORMANCE ANALYSIS</h1>

<div class="subtitle">
MAX VERSTAPPEN | BAHRAIN GRAND PRIX 2024
</div>

<div class="section-title">GEARBOX PERFORMANCE RECORDS</div>

<div class="metrics">

    <div class="metric">
        <div class="metric-label">MAXIMUM GEAR</div>
        <div class="metric-value">MAX_GEAR</div>
    </div>

    <div class="metric">
        <div class="metric-label">MOST RECORDED GEAR</div>
        <div class="metric-value">MOST_USED_GEAR</div>
    </div>

    <div class="metric">
        <div class="metric-label">GEAR 0 SAMPLES</div>
        <div class="metric-value">ZERO_SAMPLES</div>
    </div>

    <div class="metric">
        <div class="metric-label">TOTAL RECORDS</div>
        <div class="metric-value">TOTAL_RECORDS</div>
    </div>

</div>

<div class="section-title">GEAR DISTRIBUTION</div>

<div class="panel">
    <div class="panel-heading">GEAR USAGE FREQUENCY</div>

    <div class="description">
        Number of telemetry samples recorded in each gear position.
    </div>

    <div class="chart">
        CHART_CONTENT
    </div>
</div>

<div class="footer">
F1 RACE ENGINEERING COMMAND CENTRE | OPENF1 DATA
</div>

</body>
</html>
"""

replacements = {
    "MAX_GEAR": str(max_gear),
    "MOST_USED_GEAR": str(most_used_gear),
    "ZERO_SAMPLES": f"{zero_gear_samples:,}",
    "TOTAL_RECORDS": f"{total_records:,}",
    "CHART_CONTENT": chart_html
}

for key, value in replacements.items():
    html = html.replace(key, value)

output_file = Path("assets/verstappen_gear_dashboard.html")
output_file.parent.mkdir(parents=True, exist_ok=True)

output_file.write_text(html, encoding="utf-8")

print("GEAR ANALYSIS DASHBOARD CREATED")
print("--------------------------------")
print("Maximum Gear:", max_gear)
print("Most Recorded Gear:", most_used_gear)
print("Samples in Most Recorded Gear:", most_used_count)
print("Gear 0 Samples:", zero_gear_samples)
print("Total Records:", total_records)
print("Saved:", output_file.resolve())
