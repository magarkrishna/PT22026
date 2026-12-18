"""Train the house-price regression model.

Usage:
    python train_model.py

Reads data/house_prices.csv, trains a RandomForestRegressor, evaluates it on a
20% test split, and writes:
    model/house_price_model.joblib
    model/model_metadata.json
"""

from __future__ import annotations

import csv
import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "house_prices.csv"
MODEL_DIR = BASE_DIR / "model"
MODEL_PATH = MODEL_DIR / "house_price_model.joblib"
METADATA_PATH = MODEL_DIR / "model_metadata.json"

FEATURES = ["area_sqft", "bedrooms", "bathrooms", "age_years", "location_score"]
TARGET = "price"


def load_dataset() -> tuple[np.ndarray, np.ndarray]:
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATA_PATH}. Run data/generate_dataset.py first."
        )

    features: list[list[float]] = []
    prices: list[float] = []

    with DATA_PATH.open(newline="", encoding="utf-8") as csv_file:
        for row in csv.DictReader(csv_file):
            features.append([float(row[column]) for column in FEATURES])
            prices.append(float(row[TARGET]))

    if len(features) < 15:
        raise ValueError("Dataset is too small to train and evaluate a model.")

    return np.asarray(features, dtype=float), np.asarray(prices, dtype=float)


def main() -> None:
    X, y = load_dataset()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestRegressor(
        n_estimators=300,
        max_depth=12,
        min_samples_leaf=2,
        random_state=42,
    )
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    mae = float(mean_absolute_error(y_test, predictions))
    r2 = float(r2_score(y_test, predictions))

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    bundle = {
        "model": model,
        "features": FEATURES,
        "metrics": {
            "mae": round(mae, 2),
            "r2": round(r2, 4),
            "training_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
        },
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }
    joblib.dump(bundle, MODEL_PATH)

    metadata = {
        "model_type": "RandomForestRegressor",
        "features": FEATURES,
        "target": TARGET,
        "metrics": bundle["metrics"],
        "hyperparameters": {
            "n_estimators": 300,
            "max_depth": 12,
            "min_samples_leaf": 2,
            "random_state": 42,
        },
        "trained_at": bundle["trained_at"],
    }
    METADATA_PATH.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    print(f"Model saved to: {MODEL_PATH}")
    print(f"Test MAE: ${mae:,.2f}")
    print(f"Test R2:  {r2:.4f}")
    print(f"Train rows: {len(X_train)} | Test rows: {len(X_test)}")


if __name__ == "__main__":
    main()
