# Trained model folder

This folder contains the trained model artifacts produced by
`python train_model.py`:

- `house_price_model.joblib` — the trained RandomForestRegressor plus the
  feature list and evaluation metrics
- `model_metadata.json` — a human-readable training summary

Current evaluation on the 60-row test split:

- Test MAE: **$17,861.19**
- Test R²: **0.9791**
- Training rows: 240 (from 300 total synthetic records)

## Retrain the model

With the packages in `requirements.txt` installed:

```powershell
python train_model.py
```

The Dockerfile skips training if `model/house_price_model.joblib` is already
present in the build context, and trains automatically when it is missing.

## Notes

- The dataset is synthetic and generated with random seed 42, so retraining
  reproduces the same model.
- The model is binary (`.joblib`); it is copied into the Docker image by the
  Dockerfile's `COPY . .` instruction.
