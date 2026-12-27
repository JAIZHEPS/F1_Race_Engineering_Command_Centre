
import pandas as pd
from pathlib import Path

file_path = "data/processed/bahrain_2024_laps_cleaned.csv"

df = pd.read_csv(file_path)

valid_laps = df[
    (df["lap_duration"].notna()) &
    (df["lap_duration"] > 0) &
    (df["is_pit_out_lap"] == False)
].copy()

sector_columns = [
    "duration_sector_1",
    "duration_sector_2",
    "duration_sector_3"
]

sector_names = {
    "duration_sector_1": "Sector 1",
    "duration_sector_2": "Sector 2",
    "duration_sector_3": "Sector 3"
}

for column in sector_columns:
    valid_laps[column] = pd.to_numeric(
        valid_laps[column], errors="coerce"
    )

sector_results = valid_laps.groupby("driver_number")[sector_columns].mean().reset_index()

for column in sector_columns:
    sector_results = sector_results.sort_values(by=column)
    fastest_driver = sector_results.iloc[0]

    print(f"\nFASTEST {sector_names[column]}")
    print(f"Driver Number: {int(fastest_driver['driver_number'])}")
    print(f"Average Time: {fastest_driver[column]:.3f} seconds")

sector_results.to_csv(
    "data/processed/driver_sector_performance.csv",
    index=False
)

print("\nSECTOR PERFORMANCE ANALYSIS")
print("---------------------------")
print(sector_results.to_string(index=False))
print("\nSector performance data saved successfully!")
