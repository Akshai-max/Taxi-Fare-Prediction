from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


TARGET_COLUMN = "Trip_Price"
CATEGORICAL_COLUMNS = ["Time_of_Day", "Day_of_Week", "Traffic_Conditions", "Weather"]
BASE_NUMERIC_COLUMNS = ["Trip_Distance_km", "Passenger_Count", "Trip_Duration_Minutes"]
ENGINEERED_NUMERIC_COLUMNS = ["speed_kmph", "peak_hour_flag"]
ALL_FEATURE_COLUMNS = BASE_NUMERIC_COLUMNS + CATEGORICAL_COLUMNS + ENGINEERED_NUMERIC_COLUMNS


@dataclass
class TrainingArtifacts:
    model_path: Path
    encoders_path: Path


def create_peak_hour_flag(value: str) -> int:
    if pd.isna(value):
        return 0
    text = str(value).strip().lower()
    peak_aliases = {"morning", "evening", "rush_hour", "rush hour", "peak", "commute"}
    return int(text in peak_aliases)


def add_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    data = df.copy()
    duration_hours = data["Trip_Duration_Minutes"] / 60.0
    duration_hours = duration_hours.replace(0, np.nan)
    data["speed_kmph"] = data["Trip_Distance_km"] / duration_hours
    data["speed_kmph"] = data["speed_kmph"].replace([np.inf, -np.inf], np.nan)
    data["peak_hour_flag"] = data["Time_of_Day"].apply(create_peak_hour_flag).astype(float)
    return data


def build_preprocessor() -> ColumnTransformer:
    numeric_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="mean")),
        ]
    )
    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    return ColumnTransformer(
        transformers=[
            ("num", numeric_pipeline, BASE_NUMERIC_COLUMNS + ENGINEERED_NUMERIC_COLUMNS),
            ("cat", categorical_pipeline, CATEGORICAL_COLUMNS),
        ]
    )


def train_model(data_path: Path, artifacts: TrainingArtifacts) -> Dict[str, float]:
    df = pd.read_csv(data_path)
    df = df.dropna(subset=[TARGET_COLUMN]).copy()
    df = add_engineered_features(df)

    # Analysis-only feature; not used for training to avoid leakage.
    df["price_per_km_analysis"] = df[TARGET_COLUMN] / df["Trip_Distance_km"].replace(0, np.nan)
    price_per_km_mean = float(df["price_per_km_analysis"].replace([np.inf, -np.inf], np.nan).mean(skipna=True))

    X = df[ALL_FEATURE_COLUMNS]
    y = df[TARGET_COLUMN].astype(float)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
    )

    preprocessor = build_preprocessor()
    model = RandomForestRegressor(
        n_estimators=400,
        random_state=42,
        n_jobs=-1,
    )

    X_train_processed = preprocessor.fit_transform(X_train)
    X_test_processed = preprocessor.transform(X_test)

    model.fit(X_train_processed, y_train)
    predictions = model.predict(X_test_processed)

    metrics = {
        "mae": float(mean_absolute_error(y_test, predictions)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, predictions))),
        "r2": float(r2_score(y_test, predictions)),
        "price_per_km_mean_analysis": price_per_km_mean,
    }

    joblib.dump(model, artifacts.model_path)
    joblib.dump(preprocessor, artifacts.encoders_path)
    return metrics


if __name__ == "__main__":
    base_dir = Path(__file__).resolve().parent
    dataset_path = base_dir / "taxi_trip_pricing.csv"
    artifacts = TrainingArtifacts(
        model_path=base_dir / "model.pkl",
        encoders_path=base_dir / "encoders.pkl",
    )
    results = train_model(dataset_path, artifacts)
    print("Training complete.")
    print(f"MAE: {results['mae']:.4f}")
    print(f"RMSE: {results['rmse']:.4f}")
    print(f"R2: {results['r2']:.4f}")
    print(f"Avg price_per_km (analysis only): {results['price_per_km_mean_analysis']:.4f}")
