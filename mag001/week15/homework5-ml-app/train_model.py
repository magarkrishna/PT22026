"""Train the student performance model and save it as model.joblib."""

import numpy as np
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import cross_val_score, train_test_split

FEATURES = [
    "study_hours",      # hours of study per week
    "attendance",       # class attendance %
    "previous_score",   # previous exam score (0-100)
    "assignments",      # assignments completed (0-10)
    "sleep_hours",      # average sleep per night
]


def make_dataset(n=600, seed=42):
    """Build a synthetic but realistic set of student records."""
    rng = np.random.default_rng(seed)

    previous_score = np.clip(rng.normal(65, 11, n), 20, 99)
    attendance = np.clip(
        rng.normal(76 + 0.2 * (previous_score - 65), 10, n), 35, 100
    )
    study_hours = np.clip(rng.gamma(4, 1.6, n) + (attendance - 75) * 0.04, 0, 18)
    assignments = np.clip(
        np.round(2.2 + study_hours * 0.7 + rng.normal(0, 1.2, n)), 0, 10
    )
    sleep_hours = np.clip(rng.normal(6.8, 0.9, n), 3.5, 9.5)

    X = np.column_stack(
        [study_hours, attendance, previous_score, assignments, sleep_hours]
    )

    # Final score depends mostly on previous score, attendance and study time,
    # plus some random variation between students.
    score = (
        0.35 * previous_score
        + 1.8 * study_hours
        + 0.20 * attendance
        + 1.5 * assignments
        + 1.0 * sleep_hours
        + 5
        + rng.normal(0, 4, n)
    )
    y = np.clip(score, 0, 100)
    return X, y


def main():
    X, y = make_dataset()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestRegressor(
        n_estimators=200, max_depth=6, random_state=42
    )
    model.fit(X_train, y_train)

    pred = model.predict(X_test)
    r2 = r2_score(y_test, pred)
    mae = mean_absolute_error(y_test, pred)
    cv = cross_val_score(model, X, y, cv=5, scoring="r2")

    print(f"Dataset : {len(X)} students, {X.shape[1]} features")
    print(f"Train   : {len(X_train)} records | Test: {len(X_test)} records")
    print()
    print("Model   : RandomForestRegressor (200 trees, max depth 6)")
    print(f"R2      : {r2:.3f}")
    print(f"MAE     : {mae:.2f} points")
    print(f"CV R2   : {cv.mean():.3f} (+/- {cv.std():.3f})")
    print()
    print("Feature importance:")
    for name, value in sorted(
        zip(FEATURES, model.feature_importances_), key=lambda t: -t[1]
    ):
        print(f"  {name:<15} {value:.2f}")

    bundle = {
        "model": model,
        "feature_names": FEATURES,
        "metrics": {"r2": round(float(r2), 3), "mae": round(float(mae), 2)},
        "n_samples": int(len(X)),
    }
    joblib.dump(bundle, "model.joblib")
    print()
    print("Saved model -> model.joblib")


if __name__ == "__main__":
    main()
