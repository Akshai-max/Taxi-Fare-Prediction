from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, Tuple

import joblib
import numpy as np
import pandas as pd


REQUIRED_FEATURES = [
    "Trip_Distance_km",
    "Time_of_Day",
    "Day_of_Week",
    "Passenger_Count",
    "Traffic_Conditions",
    "Weather",
    "Trip_Duration_Minutes",
]


def _create_peak_hour_flag(value: str) -> int:
    if pd.isna(value):
        return 0
    normalized = str(value).strip().lower()
    return int(normalized in {"morning", "evening", "rush_hour", "rush hour", "peak", "commute"})


def _add_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    data = df.copy()
    duration_hours = data["Trip_Duration_Minutes"] / 60.0
    duration_hours = duration_hours.replace(0, np.nan)
    data["speed_kmph"] = data["Trip_Distance_km"] / duration_hours
    data["speed_kmph"] = data["speed_kmph"].replace([np.inf, -np.inf], np.nan)
    data["peak_hour_flag"] = data["Time_of_Day"].apply(_create_peak_hour_flag).astype(float)
    return data


def _apply_surge(base_price: float, time_of_day: str, traffic_conditions: str) -> float:
    multiplier = 1.0
    if str(time_of_day).strip().lower() in {"morning", "evening", "rush_hour", "rush hour", "peak"}:
        multiplier += 0.12
    if str(traffic_conditions).strip().lower() in {"high", "heavy", "jam", "congested"}:
        multiplier += 0.18
    return base_price * multiplier


def _validate_payload(payload: Dict[str, Any]) -> None:
    missing_keys = [name for name in REQUIRED_FEATURES if name not in payload]
    if missing_keys:
        raise ValueError(f"Missing required input keys: {missing_keys}")


def load_artifacts(model_path: Path, encoders_path: Path) -> Tuple[Any, Any]:
    return joblib.load(model_path), joblib.load(encoders_path)


def predict_fare(payload: Dict[str, Any], model: Any, encoders: Any) -> float:
    _validate_payload(payload)
    frame = pd.DataFrame([payload], columns=REQUIRED_FEATURES)
    frame = _add_engineered_features(frame)
    transformed = encoders.transform(frame)
    predicted = float(model.predict(transformed)[0])
    surged = _apply_surge(predicted, payload["Time_of_Day"], payload["Traffic_Conditions"])
    return round(surged, 2)
