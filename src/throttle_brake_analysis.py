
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

df = df.sort_values("date").set_index("date")

controls = df[["throttle", "brake"]].resample("20s").mean().dropna()

avg_throttle = round(df["throttle"].mean(), 2)
full_throttle = int((df["throttle"] == 100).sum())
brake_samples = int((df["brake"] > 0).sum())
brake_percentage = round((df["brake"] > 0).mean() * 100, 2)

def create_chart(column, title, color, y_title):
    fig = go.Figure()

    fig.add_trace(
        go.Scatter(
            x=controls.index,
            y=controls[column],
            mode="lines",
            line=dict(color=color, width=2.5),
            fill="tozeroy",
            fillcolor=color.replace(")", ",0.10)").replace("rgb", "rgba"),
            hovertemplate=f"<b>%{{y:.1f}}%</b><extra></extra>"
        )
    )

    fig.update_layout(
        template="plotly_dark",
        paper_bgcolor="#111B29",
        plot_bgcolor="#111B29",
        height=390,
        autosize=True,
        margin=dict(l=60, r=30, t=25, b=55),
        hovermode="x unified",
        showlegend=False,
        font=dict(
            family="Arial",
            color="#DCE3EC"
        ),
        xaxis=dict(
            title="SESSION TIMELINE",
            showgrid=False
        ),
        yaxis=dict(
            title=y_title,
            range=[0, 105],
            gridcolor="#283448"
        )
    )

    return fig.to_html(
        full_html=False,
        include_plotlyjs=False,
        config={
            "responsive": True,
            "displaylogo": False
        }
    )

throttle_chart = create_chart(
    "throttle",
    "THROTTLE INPUT",
    "rgb(34,197,94)",
    "THROTTLE (%)"
)

brake_chart = create_chart(
    "brake",
    "BRAKING ACTIVITY",
    "rgb(239,68,68)",
    "BRAKE ACTIVE (%)"
)

html = """
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script src="https://cdn.plot.ly/plotly-3.0.1.min.js"></script>

<title>F1 Throttle and Braking Dashboard</title>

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

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 15px;
    margin-bottom: 35px;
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

.status {
    color: #22C55E;
    border: 1px solid #245A40;
    background: #10271D;
    border-radius: 5px;
    padding: 9px 15px;
    font-size: 11px;
    letter-spacing: 1px;
}

.section-title {
    color: #94A3B8;
    font-size: 12px;
    letter-spacing: 2px;
    margin: 30px 0 15px;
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
    min-height: 125px;
}

.metric-label {
    color: #94A3B8;
    font-size: 11px;
    letter-spacing: 1px;
    margin-bottom: 18px;
}

.metric-value {
    font-size: 28px;
    font-weight: bold;
}

.metric-unit {
    color: #94A3B8;
    font-size: 11px;
    margin-left: 5px;
}

.panel {
    background: #111B29;
    border: 1px solid #253448;
    border-radius: 10px;
    padding: 22px 18px 10px;
    margin-bottom: 22px;
    width: 100%;
}

.panel-heading {
    font-size: 14px;
    font-weight: bold;
    letter-spacing: 1.5px;
    margin: 2px 0 5px;
}

.panel-description {
    font-size: 12px;
    color: #94A3B8;
    margin-bottom: 12px;
}

.chart {
    width: 100%;
}

.footer {
    text-align: center;
    color: #64748B;
    font-size: 11px;
    padding: 20px 0;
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
        grid-template-columns: 1fr 1fr;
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

<div class="header">
    <div>
        <div class="brand">F1 / RACE ENGINEERING</div>
        <h1>THROTTLE & BRAKING ANALYSIS</h1>
        <div class="subtitle">
            MAX VERSTAPPEN | BAHRAIN GRAND PRIX 2024
        </div>
    </div>
    <div class="status">HISTORICAL SESSION DATA</div>
</div>

<div class="section-title">DRIVER PERFORMANCE RECORDS</div>

<div class="metrics">

    <div class="metric">
        <div class="metric-label">AVERAGE THROTTLE</div>
        <span class="metric-value">AVG_THROTTLE</span>
        <span class="metric-unit">%</span>
    </div>

    <div class="metric">
        <div class="metric-label">FULL THROTTLE</div>
        <span class="metric-value">FULL_THROTTLE</span>
        <span class="metric-unit">SAMPLES</span>
    </div>

    <div class="metric">
        <div class="metric-label">BRAKE ACTIVE SAMPLES</div>
        <span class="metric-value">BRAKE_SAMPLES</span>
    </div>

    <div class="metric">
        <div class="metric-label">BRAKING FREQUENCY</div>
        <span class="metric-value">BRAKE_PERCENTAGE</span>
        <span class="metric-unit">%</span>
    </div>

</div>

<div class="section-title">TELEMETRY VISUALIZATION</div>

<div class="panel">
    <div class="panel-heading">01 / THROTTLE INPUT</div>
    <div class="panel-description">
        Accelerator input throughout the session · 20-second averages
    </div>
    <div class="chart">
        THROTTLE_CHART
    </div>
</div>

<div class="panel">
    <div class="panel-heading">02 / BRAKING ACTIVITY</div>
    <div class="panel-description">
        Average brake signal throughout the session · 20-second averages
    </div>
    <div class="chart">
        BRAKE_CHART
    </div>
</div>

<div class="footer">
    F1 RACE ENGINEERING COMMAND CENTRE | POWERED BY OPENF1 DATA
</div>

</body>
</html>
"""

replacements = {
    "AVG_THROTTLE": str(avg_throttle),
    "FULL_THROTTLE": f"{full_throttle:,}",
    "BRAKE_SAMPLES": f"{brake_samples:,}",
    "BRAKE_PERCENTAGE": str(brake_percentage),
    "THROTTLE_CHART": throttle_chart,
    "BRAKE_CHART": brake_chart
}

for key, value in replacements.items():
    html = html.replace(key, value)

output_file = Path("assets/verstappen_throttle_brake_dashboard.html")
output_file.parent.mkdir(parents=True, exist_ok=True)

output_file.write_text(html, encoding="utf-8")

print("THROTTLE AND BRAKING DASHBOARD CREATED")
print("----------------------------------------")
print("Average Throttle:", avg_throttle, "%")
print("Full Throttle Samples:", full_throttle)
print("Brake Active Samples:", brake_samples)
print("Brake Active Percentage:", brake_percentage, "%")
print("Chart Intervals:", len(controls))
print("Saved:", output_file.resolve())
