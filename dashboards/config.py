"""Design tokens, F1 metadata, and dataset configuration."""

from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = PROJECT_ROOT / "data"
RAW_DIR = DATA_DIR / "raw"
PROCESSED_DIR = DATA_DIR / "processed"
ASSETS_DIR = PROJECT_ROOT / "assets"

EVENT_INFO = {
    "event_name": "2024 Bahrain Grand Prix",
    "circuit": "Bahrain International Circuit",
    "location": "Sakhir, Bahrain",
    "session": "Race",
    "session_key": 9472,
    "meeting_key": 1229,
    "date": "2 March 2024",
    "race_laps": 57,
    "telemetry_driver_number": 1,
    "telemetry_driver_code": "VER",
    "telemetry_driver_name": "Max Verstappen",
    "data_source": "OpenF1 API (https://api.openf1.org/v1/)",
}

# Design system palette
COLORS = {
    "bg": "#080B12",
    "bg_secondary": "#111827",
    "card": "#151D2B",
    "border": "#243044",
    "border_strong": "#334155",
    "red": "#E10600",
    "cyan": "#00D4FF",
    "green": "#00E676",
    "amber": "#FFB703",
    "purple": "#A855F7",
    "text": "#F5F7FA",
    "text_secondary": "#9CA3AF",
    "muted": "#64748B",
}

# 2024 Bahrain Grand Prix drivers (verified against session_key 9472)
DRIVER_INFO = {
    1:  {"code": "VER", "name": "Max Verstappen",   "team": "Red Bull Racing", "color": "#3671C6"},
    11: {"code": "PER", "name": "Sergio Pérez",     "team": "Red Bull Racing", "color": "#5B8FE0"},
    16: {"code": "LEC", "name": "Charles Leclerc",  "team": "Ferrari",         "color": "#E8002D"},
    55: {"code": "SAI", "name": "Carlos Sainz",     "team": "Ferrari",         "color": "#FF5A5F"},
    63: {"code": "RUS", "name": "George Russell",   "team": "Mercedes",        "color": "#27F4D2"},
    44: {"code": "HAM", "name": "Lewis Hamilton",   "team": "Mercedes",        "color": "#00B8A9"},
    4:  {"code": "NOR", "name": "Lando Norris",     "team": "McLaren",         "color": "#FF8000"},
    81: {"code": "PIA", "name": "Oscar Piastri",    "team": "McLaren",         "color": "#FFA64D"},
    14: {"code": "ALO", "name": "Fernando Alonso",  "team": "Aston Martin",    "color": "#229971"},
    18: {"code": "STR", "name": "Lance Stroll",     "team": "Aston Martin",    "color": "#3BB58C"},
    27: {"code": "HUL", "name": "Nico Hülkenberg",  "team": "Haas F1 Team",    "color": "#B6BABD"},
    20: {"code": "MAG", "name": "Kevin Magnussen",  "team": "Haas F1 Team",    "color": "#8E9398"},
    22: {"code": "TSU", "name": "Yuki Tsunoda",     "team": "RB",              "color": "#6692FF"},
    3:  {"code": "RIC", "name": "Daniel Ricciardo", "team": "RB",              "color": "#8FB2FF"},
    23: {"code": "ALB", "name": "Alexander Albon",  "team": "Williams",        "color": "#64C4FF"},
    2:  {"code": "SAR", "name": "Logan Sargeant",   "team": "Williams",        "color": "#3898D6"},
    24: {"code": "ZHO", "name": "Zhou Guanyu",      "team": "Kick Sauber",     "color": "#52E252"},
    77: {"code": "BOT", "name": "Valtteri Bottas",  "team": "Kick Sauber",     "color": "#2BB52B"},
    10: {"code": "GAS", "name": "Pierre Gasly",     "team": "Alpine",          "color": "#FF87BC"},
    31: {"code": "OCO", "name": "Esteban Ocon",     "team": "Alpine",          "color": "#D95F96"},
}

DRIVER_CODES = {num: info["code"] for num, info in DRIVER_INFO.items()}
DRIVER_NAMES = {num: info["name"] for num, info in DRIVER_INFO.items()}
DRIVER_TEAMS = {num: info["team"] for num, info in DRIVER_INFO.items()}
DRIVER_COLORS = {info["code"]: info["color"] for info in DRIVER_INFO.values()}

COMPOUND_COLORS = {
    "SOFT": "#E10600",
    "MEDIUM": "#FFD12E",
    "HARD": "#E5E7EB",
    "INTERMEDIATE": "#00E676",
    "WET": "#00D4FF",
}

# DRS code interpretation aligned with src/drs_analysis.py and OpenF1 telemetry codes
DRS_CATEGORY_MAP = {
    0: "DRS OFF (Confirmed Inactive)",
    1: "DRS OFF (Confirmed Inactive)",
    2: "Unknown / Indeterminate",
    3: "Unknown / Indeterminate",
    8: "DRS Eligible (Detected)",
    10: "DRS ON (Confirmed Active)",
    12: "DRS ON (Confirmed Active)",
    14: "DRS ON (Confirmed Active)",
}

DRS_CATEGORY_COLORS = {
    "DRS ON (Confirmed Active)": "#00E676",
    "DRS Eligible (Detected)": "#FFB703",
    "DRS OFF (Confirmed Inactive)": "#E10600",
    "Unknown / Indeterminate": "#9CA3AF",
}

OUTLIER_LAP_THRESHOLD_SEC = 115.0

NAV_PAGES = [
    ("Overview", "🏁"),
    ("Driver Performance", "👤"),
    ("Speed Analysis", "⚡"),
    ("Throttle & Brake Analysis", "🎛️"),
    ("Gear Analysis", "⚙️"),
    ("DRS Analysis", "🪽"),
    ("Lap Time Analysis", "⏱️"),
    ("Sector Analysis", "📊"),
    ("Tire Performance", "🛞"),
    ("Race Strategy", "♟️"),
    ("Driver Comparison", "⚔️"),
    ("About Project", "ℹ️"),
]
