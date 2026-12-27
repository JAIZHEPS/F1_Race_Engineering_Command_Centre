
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

avg_speed = round(df["speed"].mean(), 2)
max_speed = int(df["speed"].max())
total_records = len(df)
max_rpm = int(df["rpm"].max())
full_throttle = int((df["throttle"] == 100).sum())
brake_percentage = round((df["brake"] > 0).mean() * 100, 2)

speed_data = (
    df.set_index("date")["speed"]
    .resample("15s")
    .mean()
    .dropna()
)

fig = go.Figure()

fig.add_trace(
    go.Scatter(
        x=speed_data.index,
        y=speed_data.values,
        mode="lines",
        name="Average Speed",
        line=dict(color="#EF3340", width=2.5),
        hovertemplate="<b>%{y:.1f} km/h</b><extra></extra>"
    )
)

fig.update_layout(
    template="plotly_dark",
    paper_bgcolor="#101722",
    plot_bgcolor="#101722",
    height=680,
    autosize=True,
    margin=dict(l=55, r=35, t=35, b=55),
    hovermode="x unified",
    showlegend=False,
    font=dict(
        family="Arial",
        color="#DCE3EC"
    ),
    xaxis=dict(
        title="SESSION TIMELINE",
        showgrid=False,
        zeroline=False
    ),
    yaxis=dict(
        title="SPEED (KM/H)",
        range=[0, 350],
        gridcolor="#283444",
        zeroline=False
    )
)

chart_html = fig.to_html(
    full_html=False,
    include_plotlyjs=True,
    config={
        "responsive": True,
        "displaylogo": False,
        "scrollZoom": True
    }
)

html = """
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>F1 Race Engineering Dashboard</title>

<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    padding: 28px 35px;
    background: #080D14;
    color: #F1F5F9;
    font-family: Arial, sans-serif;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 28px;
}

.brand {
    color: #EF3340;
    font-size: 13px;
    font-weight: bold;
    letter-spacing: 3px;
}

.session {
    color: #94A3B8;
    font-size: 13px;
}

h1 {
    font-size: 28px;
    margin: 12px 0 5px;
    letter-spacing: 1px;
}

.subtitle {
    color: #94A3B8;
    font-size: 13px;
}

.section-title {
    font-size: 13px;
    color: #94A3B8;
    letter-spacing: 2px;
    margin: 30px 0 14px;
}

.metrics {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
}

.metric {
    background: #111B29;
    border: 1px solid #253448;
    border-radius: 10px;
    padding: 22px;
    min-height: 115px;
}

.metric-label {
    color: #94A3B8;
    font-size: 11px;
    letter-spacing: 1.5px;
    margin-bottom: 15px;
}

.metric-value {
    font-size: 29px;
    font-weight: bold;
}

.metric-unit {
    color: #94A3B8;
    font-size: 12px;
    margin-left: 5px;
}

.chart-container {
    margin-top: 20px;
    background: #101722;
    border: 1px solid #253448;
    border-radius: 10px;
    padding: 12px;
    width: 100%;
    min-height: 700px;
}

.footer {
    text-align: center;
    color: #64748B;
    font-size: 11px;
    margin-top: 22px;
    padding-bottom: 15px;
}

@media (max-width: 700px) {
    body {
        padding: 18px 12px;
    }

    .metrics {
        grid-template-columns: repeat(2, 1fr);
    }

    h1 {
        font-size: 21px;
    }

    .chart-container {
        padding: 4px;
        min-height: 550px;
    }
}
</style>
</head>

<body>

<div class="header">
    <div>
        <div class="brand">F1 / RACE ENGINEERING</div>
        <h1>TELEMETRY COMMAND CENTRE</h1>
        <div class="subtitle">
            MAX VERSTAPPEN &nbsp; | &nbsp; BAHRAIN GRAND PRIX 2024
        </div>
    </div>
    <div class="session">HISTORICAL SESSION DATA</div>
</div>

<div class="section-title">DRIVER PERFORMANCE RECORDS</div>

<div class="metrics">

    <div class="metric">
        <div class="metric-label">MAXIMUM SPEED</div>
        <span class="metric-value">MAX_SPEED</span>
        <span class="metric-unit">KM/H</span>
    </div>

    <div class="metric">
        <div class="metric-label">AVERAGE SPEED</div>
        <span class="metric-value">AVG_SPEED</span>
        <span class="metric-unit">KM/H</span>
    </div>

    <div class="metric">
        <div class="metric-label">TELEMETRY RECORDS</div>
        <span class="metric-value">TOTAL_RECORDS</span>
        <span class="metric-unit">SAMPLES</span>
    </div>

    <div class="metric">
        <div class="metric-label">MAXIMUM ENGINE RPM</div>
        <span class="metric-value">MAX_RPM</span>
        <span class="metric-unit">RPM</span>
    </div>

    <div class="metric">
        <div class="metric-label">FULL THROTTLE</div>
        <span class="metric-value">FULL_THROTTLE</span>
        <span class="metric-unit">SAMPLES</span>
    </div>

    <div class="metric">
        <div class="metric-label">BRAKE ACTIVE</div>
        <span class="metric-value">BRAKE_PERCENTAGE%</span>
        <span class="metric-unit">OF SAMPLES</span>
    </div>

</div>

<div class="section-title">SPEED PERFORMANCE ANALYSIS</div>

<div class="chart-container">
    CHART_CONTENT
</div>

<div class="footer">
    F1 RACE ENGINEERING COMMAND CENTRE | DATA SOURCE: OPENF1
</div>

</body>
</html>
"""

replacements = {
    "MAX_SPEED": f"{max_speed}",
    "AVG_SPEED": f"{avg_speed}",
    "TOTAL_RECORDS": f"{total_records:,}",
    "MAX_RPM": f"{max_rpm:,}",
    "FULL_THROTTLE": f"{full_throttle:,}",
    "BRAKE_PERCENTAGE": f"{brake_percentage}",
    "CHART_CONTENT": chart_html
}

for key, value in replacements.items():
    html = html.replace(key, value)

output_file = Path("assets/verstappen_speed_dashboard.html")
output_file.parent.mkdir(parents=True, exist_ok=True)

output_file.write_text(html, encoding="utf-8")

print("F1 ENGINEERING DASHBOARD CREATED")
print("-----------------------------------")
print("Maximum Speed:", max_speed, "km/h")
print("Average Speed:", avg_speed, "km/h")
print("Telemetry Records:", total_records)
print("Chart Intervals:", len(speed_data))
print("Saved:", output_file.resolve())
