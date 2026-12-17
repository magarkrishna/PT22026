"""Flask web app and REST API for house-price prediction."""

from __future__ import annotations

import math
import os
from pathlib import Path
from typing import Any

import joblib
from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model" / "house_price_model.joblib"

app = Flask(__name__)

FEATURES = ["area_sqft", "bedrooms", "bathrooms", "age_years", "location_score"]

FIELD_RULES: dict[str, dict[str, Any]] = {
    "area_sqft": {"label": "Living area (sq ft)", "min": 200, "max": 10000, "integer": False},
    "bedrooms": {"label": "Bedrooms", "min": 1, "max": 10, "integer": True},
    "bathrooms": {"label": "Bathrooms", "min": 1, "max": 10, "integer": True},
    "age_years": {"label": "Age of the house (years)", "min": 0, "max": 100, "integer": True},
    "location_score": {"label": "Location score (1-10)", "min": 1, "max": 10, "integer": True},
}

DEFAULT_FORM = {
    "area_sqft": "1800",
    "bedrooms": "3",
    "bathrooms": "2",
    "age_years": "10",
    "location_score": "7",
}

_bundle: dict[str, Any] | None = None


def load_bundle() -> dict[str, Any]:
    """Load the trained model bundle once."""
    global _bundle
    if _bundle is not None:
        return _bundle
    if not MODEL_PATH.exists():
        raise RuntimeError(
            "Trained model not found. Run 'python train_model.py' "
            "or rebuild the Docker image so it trains the model automatically."
        )
    try:
        _bundle = joblib.load(MODEL_PATH)
    except Exception as exc:  # pragma: no cover - defensive
        raise RuntimeError("Could not load the trained model.") from exc
    return _bundle


def validate_payload(payload: dict[str, Any]) -> tuple[dict[str, float], dict[str, str]]:
    """Validate all model inputs and return numeric values plus field errors."""
    values: dict[str, float] = {}
    errors: dict[str, str] = {}

    for feature in FEATURES:
        rule = FIELD_RULES[feature]
        raw = payload.get(feature)
        if raw is None or str(raw).strip() == "":
            errors[feature] = f"{rule['label']} is required."
            continue

        try:
            value = float(raw)
        except (TypeError, ValueError):
            errors[feature] = f"{rule['label']} must be a number."
            continue

        if not math.isfinite(value):
            errors[feature] = f"{rule['label']} must be a finite number."
            continue

        if rule["integer"] and not value.is_integer():
            errors[feature] = f"{rule['label']} must be a whole number."
            continue

        if value < rule["min"] or value > rule["max"]:
            errors[feature] = (
                f"{rule['label']} must be between {rule['min']} and {rule['max']}."
            )
            continue

        values[feature] = value

    return values, errors


def predict_price(values: dict[str, float]) -> float:
    """Return a non-negative predicted price in USD."""
    bundle = load_bundle()
    model = bundle["model"]
    features = bundle.get("features", FEATURES)
    vector = [[values[feature] for feature in features]]
    prediction = float(model.predict(vector)[0])
    return round(max(prediction, 0.0), 2)


def model_metrics() -> dict[str, Any]:
    try:
        return load_bundle().get("metrics", {})
    except RuntimeError:
        return {}


@app.route("/", methods=["GET", "POST"])
def index():
    form_values = dict(DEFAULT_FORM)
    errors: dict[str, str] = {}
    prediction: float | None = None
    metrics = model_metrics()

    if request.method == "POST":
        form_values = {
            feature: str(request.form.get(feature, DEFAULT_FORM[feature])).strip()
            for feature in FEATURES
        }
        values, errors = validate_payload(form_values)

        if not errors:
            try:
                prediction = predict_price(values)
            except RuntimeError as exc:
                errors["model"] = str(exc)

    return render_template(
        "index.html",
        form_values=form_values,
        errors=errors,
        prediction=prediction,
        metrics=metrics,
        features=FEATURES,
    )


@app.route("/api/predict", methods=["POST"])
def api_predict():
    payload = request.get_json(silent=True)
    if payload is None:
        payload = request.form.to_dict()
    if not isinstance(payload, dict):
        return jsonify({"status": "error", "errors": {"body": "Send a JSON object of feature values."}}), 400

    values, errors = validate_payload(payload)
    if errors:
        return jsonify({"status": "error", "errors": errors}), 400

    try:
        price = predict_price(values)
    except RuntimeError as exc:
        return (
            jsonify(
                {
                    "status": "error",
                    "errors": {"model": str(exc)},
                }
            ),
            503,
        )

    return jsonify(
        {
            "status": "success",
            "prediction": price,
            "currency": "USD",
            "input": values,
        }
    )


@app.route("/api/model", methods=["GET"])
def api_model():
    try:
        bundle = load_bundle()
    except RuntimeError as exc:
        return jsonify({"status": "error", "error": str(exc)}), 503

    return jsonify(
        {
            "model_type": type(bundle["model"]).__name__,
            "features": bundle.get("features", FEATURES),
            "metrics": bundle.get("metrics", {}),
            "trained_at": bundle.get("trained_at"),
        }
    )


@app.route("/health", methods=["GET"])
def health():
    try:
        load_bundle()
        ready = True
    except RuntimeError:
        ready = False

    return (
        jsonify(
            {
                "status": "ok" if ready else "error",
                "service": "house-price-prediction",
                "model_loaded": ready,
            }
        ),
        200 if ready else 503,
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
