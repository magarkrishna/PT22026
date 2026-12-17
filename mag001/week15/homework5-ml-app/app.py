"""Student Performance Prediction - small Flask app for the trained model."""

from pathlib import Path

import joblib
import numpy as np
from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
bundle = joblib.load(BASE_DIR / "model.joblib")
MODEL = bundle["model"]
FEATURES = bundle["feature_names"]
METRICS = bundle["metrics"]
N_SAMPLES = bundle["n_samples"]

# field -> (min, max, step, label)
FIELDS = {
    "study_hours": (0, 20, 0.5, "Study hours per week"),
    "attendance": (0, 100, 1, "Attendance (%)"),
    "previous_score": (0, 100, 1, "Previous score"),
    "assignments": (0, 10, 1, "Assignments completed (out of 10)"),
    "sleep_hours": (3, 12, 0.5, "Sleep hours per night"),
}
DEFAULTS = {
    "study_hours": 6,
    "attendance": 85,
    "previous_score": 70,
    "assignments": 8,
    "sleep_hours": 7,
}

app = Flask(__name__)


def parse_inputs(source):
    values, errors = {}, []
    for field, (low, high, _step, label) in FIELDS.items():
        raw = source.get(field)
        if raw is None or str(raw).strip() == "":
            errors.append(f"{label} is required.")
            values[field] = DEFAULTS[field]
            continue
        try:
            value = float(raw)
        except (TypeError, ValueError):
            errors.append(f"{label} must be a number.")
            values[field] = DEFAULTS[field]
            continue
        if value < low or value > high:
            errors.append(f"{label} must be between {low:g} and {high:g}.")
            value = min(max(value, low), high)
        values[field] = value
    return values, errors


def make_prediction(values):
    row = np.array([[values[f] for f in FEATURES]], dtype=float)
    score = float(np.clip(MODEL.predict(row)[0], 0, 100))
    score = round(score, 1)
    return {
        "predicted_score": score,
        "pass": score >= 60,
        "pass_mark": 60,
    }


@app.route("/")
def index():
    return render_template(
        "index.html",
        fields=FIELDS,
        form=DEFAULTS,
        metrics=METRICS,
        n_samples=N_SAMPLES,
        result=None,
        error=None,
    )


@app.route("/predict", methods=["POST"])
def predict():
    values, errors = parse_inputs(request.form)
    result = make_prediction(values) if not errors else None
    return render_template(
        "index.html",
        fields=FIELDS,
        form=values,
        metrics=METRICS,
        n_samples=N_SAMPLES,
        result=result,
        error=" ".join(errors) if errors else None,
    )


@app.route("/api/predict", methods=["POST"])
def api_predict():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Send a JSON object with the student details."}), 400

    values, errors = parse_inputs(data)
    if errors:
        return jsonify({"error": " ".join(errors)}), 400

    result = make_prediction(values)
    return jsonify(
        {
            "predicted_score": result["predicted_score"],
            "pass": result["pass"],
            "pass_mark": result["pass_mark"],
            "model": "RandomForestRegressor",
            "r2": METRICS["r2"],
            "input": values,
        }
    )


@app.route("/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
