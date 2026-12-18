"""Generate a reproducible synthetic house-price dataset.

Usage:
    python data/generate_dataset.py

The dataset is synthetic so the project has no external downloads. It is
included in the repository as data/house_prices.csv; rerunning this script
recreates the same 300 rows with random seed 42.
"""

from __future__ import annotations

import csv
import random
from pathlib import Path

ROWS = 300
SEED = 42
OUTPUT = Path(__file__).resolve().parent / "house_prices.csv"


def main() -> None:
    rng = random.Random(SEED)
    records: list[dict[str, float | int]] = []

    for _ in range(ROWS):
        area_sqft = rng.randint(600, 3600)
        bedrooms = min(6, max(1, round(area_sqft / 900) + rng.randint(-1, 1)))
        bathrooms = min(5, max(1, round(bedrooms / 2) + rng.randint(0, 1)))
        age_years = rng.randint(0, 60)
        location_score = rng.randint(1, 10)

        base_price = (
            45_000
            + 120 * area_sqft
            + 7_000 * bedrooms
            + 11_000 * bathrooms
            - 900 * age_years
            + 18_000 * location_score
            + 2_500 * location_score**2
        )
        price = max(45_000, base_price + rng.gauss(0, 12_000))
        price = int(round(price / 100) * 100)

        records.append(
            {
                "area_sqft": area_sqft,
                "bedrooms": bedrooms,
                "bathrooms": bathrooms,
                "age_years": age_years,
                "location_score": location_score,
                "price": price,
            }
        )

    with OUTPUT.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=list(records[0].keys()))
        writer.writeheader()
        writer.writerows(records)

    print(f"Wrote {len(records)} rows to {OUTPUT}")


if __name__ == "__main__":
    main()
