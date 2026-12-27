
import pandas as pd
import plotly.express as px
from pathlib import Path

tire_performance = pd.read_csv(
    "data/processed/tire_compound_performance.csv"
)

driver_tire = pd.read_csv(
    "data/processed/driver_tire_performance.csv"
)

stint_performance = pd.read_csv(
    "data/processed/tire_stint_performance.csv"
)

print("TIRE DASHBOARD DATA")
print("-------------------")
print("Compound Records:", len(tire_performance))
print("Driver Records:", len(driver_tire))
print("Stint Records:", len(stint_performance))

print("\nAll tire dashboard data loaded successfully!")
