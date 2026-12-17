# Homework 5 - Student Performance Prediction (Flask + Scikit-learn)

A small machine learning web app that predicts a student's final score from
study hours, attendance, previous score, completed assignments and sleep.
The model is a `RandomForestRegressor` trained with scikit-learn on 600
synthetic student records.

## Files

| File | Purpose |
|---|---|
| `train_model.py` | Creates the dataset, trains the model and saves `model.joblib` |
| `model.joblib` | Trained Random Forest model + feature names and metrics |
| `app.py` | Flask app with HTML form (`/predict`), JSON API (`/api/predict`) and `/health` |
| `templates/index.html` | Page with the input form and prediction result |
| `static/style.css` | Page styles |
| `requirements.txt` | Flask, scikit-learn, numpy and joblib versions |
| `Dockerfile` | `python:3.12-slim` image, installs requirements, runs `app.py` on port 5000 |

## Train the model

```powershell
docker run --rm -v "${PWD}:/app" -w /app krishna/ml-app:1.0 python train_model.py
```

Output on this machine: R2 0.816, MAE 3.37 points, 5-fold CV R2 0.820.
Training is deterministic (`random_state=42`), so the saved `model.joblib` is
reproducible.

## Build and run

```powershell
docker build -t krishna/ml-app:1.0 .
docker run -d --name ml_app -p 8083:5000 krishna/ml-app:1.0
docker ps --filter name=ml_app
```

Open <http://localhost:8083> in a browser.

## API

```powershell
Invoke-RestMethod -Uri http://localhost:8083/api/predict -Method Post `
  -ContentType "application/json" `
  -Body '{"study_hours":7,"attendance":90,"previous_score":78,"assignments":9,"sleep_hours":7}' |
  ConvertTo-Json
```

Response:

```json
{
  "predicted_score": 79.7,
  "pass": true,
  "pass_mark": 60,
  "model": "RandomForestRegressor",
  "r2": 0.816,
  "input": { "...": "..." }
}
```

`GET /health` returns `{"status":"ok"}` (used by the Docker health check).

## Logs and restart

```powershell
docker logs ml_app
docker stop ml_app
docker start ml_app
```

The container keeps working after a restart; test the prediction again at
<http://localhost:8083>.

## Screenshots for submission

1. `01-home.png` - app home page
2. `02-form-filled.png` - filled input form
3. `03-result-high.png` - prediction for a strong student (79.7, Pass)
4. `04-result-low.png` - prediction for a weak student (50.1, Below pass mark)
5. `05-training.png` - model training output
6. `06-docker-build.png` - image build
7. `07-docker-run-ps.png` - container started and running
8. `08-docker-logs.png` - startup banner and request logs
9. `09-api-test.png` - JSON API test from PowerShell
10. `10-restart-test.png` - stop/start and prediction still working
