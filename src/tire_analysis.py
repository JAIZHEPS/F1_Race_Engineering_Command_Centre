
import requests
import pandas as pd
from pathlib import Path

url = "https://api.openf1.org/v1/stints"

params = {
    "session_key": 9472
}

response = requests.get(url, params=params)
response.raise_for_status()

data = response.json()

df = pd.DataFrame(data)

Path("data/raw").mkdir(parents=True, exist_ok=True)

df.to_csv(
    "data/raw/bahrain_2024_stints.csv",
    index=False
)

print("TIRE DATA COLLECTION")
print("--------------------")
print("Total Records:", len(df))
print("\nColumns:")
print(df.columns.tolist())

print("\nTire Compound Distribution:")
print(df["compound"].value_counts())

print("\nFirst 5 Records:")
print(df.head())

print("\nSTINT DATA INSPECTION")
print("---------------------")

print("\nMissing Values:")
print(df.isnull().sum())

print("\nUnique Tire Compounds:")
print(df["compound"].unique())

print("\nStint Records by Driver:")
print(
    df.groupby("driver_number")["stint_number"]
    .count()
    .sort_values(ascending=False)
)

print("\nTire Stint Details:")
print(
    df[
        [
            "driver_number",
            "stint_number",
            "lap_start",
            "lap_end",
            "compound",
            "tyre_age_at_start"
        ]
    ].to_string(index=False)
)

print("\nMATCHING TIRE DATA WITH LAP TIMES")
print("---------------------------------")

laps = pd.read_csv(
    "data/processed/bahrain_2024_laps_cleaned.csv"
)

valid_laps = laps[
    (laps["lap_duration"].notna()) &
    (laps["lap_duration"] > 0) &
    (laps["is_pit_out_lap"] == False)
].copy()

stint_columns = [
    "driver_number",
    "stint_number",
    "lap_start",
    "lap_end",
    "compound",
    "tyre_age_at_start"
]

merged = valid_laps.merge(
    df[stint_columns],
    on="driver_number",
    how="left"
)

matched = merged[
    (merged["lap_number"] >= merged["lap_start"]) &
    (merged["lap_number"] <= merged["lap_end"])
].copy()

matched = matched.drop_duplicates(
    subset=["driver_number", "lap_number"]
)

matched.to_csv(
    "data/processed/tire_lap_performance.csv",
    index=False
)

print("Valid Lap Records:", len(valid_laps))
print("Matched Lap Records:", len(matched))
print("Unmatched Lap Records:", len(valid_laps) - len(matched))

print("\nMatched Tire Compound Distribution:")
print(matched["compound"].value_counts())

print("\nSample Matched Records:")
print(
    matched[
        [
            "driver_number",
            "lap_number",
            "lap_duration",
            "compound",
            "stint_number"
        ]
    ].head(10).to_string(index=False)
)

print("\nTire and lap data matching completed!")

print("\nSTINT MATCHING VALIDATION")
print("-------------------------")

duplicate_assignments = merged[
    (merged["lap_number"] >= merged["lap_start"]) &
    (merged["lap_number"] <= merged["lap_end"])
]

duplicate_count = duplicate_assignments.duplicated(
    subset=["driver_number", "lap_number"],
    keep=False
).sum()

print("Matched rows before duplicate removal:", len(duplicate_assignments))
print("Duplicate assignment rows:", duplicate_count)

if duplicate_count > 0:
    print("\nOverlapping Stint Assignments:")
    print(
        duplicate_assignments[
            duplicate_assignments.duplicated(
                subset=["driver_number", "lap_number"],
                keep=False
            )
        ][
            ["driver_number", "lap_number", "stint_number", "compound"]
        ].to_string(index=False)
    )
else:
    print("No overlapping stint assignments found.")

print("\nTIRE COMPOUND PERFORMANCE")
print("-------------------------")

tire_performance = matched.groupby("compound").agg(
    average_lap_time=("lap_duration", "mean"),
    fastest_lap=("lap_duration", "min"),
    slowest_lap=("lap_duration", "max"),
    total_laps=("lap_duration", "count"),
    drivers=("driver_number", "nunique")
).reset_index()

tire_performance = tire_performance.sort_values(
    by="average_lap_time"
)

print(tire_performance.to_string(index=False))

tire_performance.to_csv(
    "data/processed/tire_compound_performance.csv",
    index=False
)

print("\nTire performance data saved successfully!")

print("\nDRIVER-WISE TIRE PERFORMANCE")
print("----------------------------")

driver_tire_performance = matched.groupby(
    ["driver_number", "compound"]
)["lap_duration"].mean().unstack()

driver_tire_performance = driver_tire_performance.reset_index()

if "HARD" in driver_tire_performance.columns and "SOFT" in driver_tire_performance.columns:
    driver_tire_performance["soft_minus_hard"] = (
        driver_tire_performance["SOFT"] -
        driver_tire_performance["HARD"]
    )

print(driver_tire_performance.to_string(index=False))

driver_tire_performance.to_csv(
    "data/processed/driver_tire_performance.csv",
    index=False
)

print("\nDriver-wise tire performance saved successfully!")

print("\nTIRE STINT PERFORMANCE")
print("----------------------")

stint_performance = matched.groupby(
    ["driver_number", "stint_number", "compound"]
).agg(
    average_lap_time=("lap_duration", "mean"),
    fastest_lap=("lap_duration", "min"),
    slowest_lap=("lap_duration", "max"),
    total_laps=("lap_duration", "count")
).reset_index()

stint_performance = stint_performance.sort_values(
    by=["driver_number", "stint_number"]
)

print(stint_performance.to_string(index=False))

stint_performance.to_csv(
    "data/processed/tire_stint_performance.csv",
    index=False
)

print("\nTire stint performance saved successfully!")

print("\nTIRE STINT PERFORMANCE")
print("----------------------")

stint_performance = matched.groupby(
    ["driver_number", "stint_number", "compound"]
).agg(
    average_lap_time=("lap_duration", "mean"),
    fastest_lap=("lap_duration", "min"),
    slowest_lap=("lap_duration", "max"),
    total_laps=("lap_duration", "count")
).reset_index()

stint_performance = stint_performance.sort_values(
    by=["driver_number", "stint_number"]
)

print(stint_performance.to_string(index=False))

stint_performance.to_csv(
    "data/processed/tire_stint_performance.csv",
    index=False
)

print("\nTire stint performance saved successfully!")

print("\nTIRE STINT PERFORMANCE")
print("----------------------")

stint_performance = matched.groupby(
    ["driver_number", "stint_number", "compound"]
).agg(
    average_lap_time=("lap_duration", "mean"),
    fastest_lap=("lap_duration", "min"),
    slowest_lap=("lap_duration", "max"),
    total_laps=("lap_duration", "count")
).reset_index()

stint_performance = stint_performance.sort_values(
    by=["driver_number", "stint_number"]
)

print(stint_performance.to_string(index=False))

stint_performance.to_csv(
    "data/processed/tire_stint_performance.csv",
    index=False
)

print("\nTire stint performance saved successfully!")

print("\nTIRE STINT PERFORMANCE")
print("----------------------")

stint_performance = matched.groupby(
    ["driver_number", "stint_number", "compound"]
).agg(
    average_lap_time=("lap_duration", "mean"),
    fastest_lap=("lap_duration", "min"),
    slowest_lap=("lap_duration", "max"),
    total_laps=("lap_duration", "count")
).reset_index()

stint_performance = stint_performance.sort_values(
    by=["driver_number", "stint_number"]
)

print(stint_performance.to_string(index=False))

stint_performance.to_csv(
    "data/processed/tire_stint_performance.csv",
    index=False
)

print("\nTire stint performance saved successfully!")
