# Homework 5 — Containerized House Price Prediction

**Chosen application:** House Price Prediction.

A Flask web app that loads a scikit-learn `RandomForestRegressor` and predicts
house prices from five inputs. It provides a browser UI and a JSON REST API and
runs in a single Docker container.

## Architecture

```text
Browser / API client
       |
       | http://localhost:5001
       v
house-price-app  (python:3.12-slim + Flask + Gunicorn + scikit-learn model)
       |
       +-- data/house_prices.csv       synthetic training data (300 rows)
       +-- train_model.py              trains and saves the model
       +-- model/house_price_model.joblib   trained model artifact
```

## Files

| File | Purpose |
| --- | --- |
| `app.py` | Flask web route and REST endpoints |
| `train_model.py` | Trains/evaluates the model and saves the artifact |
| `data/house_prices.csv` | Reproducible synthetic dataset |
| `data/generate_dataset.py` | Recreates the dataset with seed 42 |
| `templates/index.html` | Browser UI |
| `static/style.css`, `static/app.js` | Styling and API-driven form |
| `requirements.txt` | Python libraries |
| `Dockerfile` | Builds the image, installing dependencies and training the model if needed |
| `model/README.md` | Notes about where the trained artifact is stored |

## Step-by-step

Run all commands from this folder (`homework5-ml-prediction`).

### 1. Build the Docker image

```powershell
docker build -t house-price-ml:1.0 .
```

The build installs Flask, scikit-learn, NumPy, and Gunicorn. A trained model is
already included at `model/house_price_model.joblib`, so the Dockerfile copies it
into the image. If the `.joblib` file is ever missing from the build context,
the Dockerfile runs `python train_model.py` during the build to create it.
Training takes only a few seconds on 300 rows.

You can also retrain locally before building (requires Python 3.12 and the
libraries in `requirements.txt`):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python train_model.py
```

The training script prints the test MAE and R² and writes:

- `model/house_price_model.joblib`
- `model/model_metadata.json`

The included model's test metrics are MAE **$17,861.19** and R² **0.9791**.
These values appear in the web UI and the `/api/model` endpoint.

### 2. Run the container and map the port

```powershell
docker run -d --name house-price-app -p 5001:5000 house-price-ml:1.0
docker ps
```

Open <http://localhost:5001> in a browser.

### 3. Test the web interface

Use defaults or try a property such as:

| Field | Value |
| --- | --- |
| Living area | 1800 sq ft |
| Bedrooms | 3 |
| Bathrooms | 2 |
| Age | 10 years |
| Location score | 7 |

Click **Predict Price** and confirm that a dollar estimate and the input
summary appear. Also try an invalid value (for example, 50 sq ft) to see
validation.

### 4. Test the REST API

PowerShell:

```powershell
$body = '{"area_sqft": 1800, "bedrooms": 3, "bathrooms": 2, "age_years": 10, "location_score": 7}'
Invoke-RestMethod -Method Post -Uri http://localhost:5001/api/predict `
  -ContentType 'application/json' -Body $body | ConvertTo-Json
```

macOS/Linux/Git Bash:

```bash
curl -X POST http://localhost:5001/api/predict \
  -H "Content-Type: application/json" \
  -d '{"area_sqft": 1800, "bedrooms": 3, "bathrooms": 2, "age_years": 10, "location_score": 7}'
```

Expected response (amount depends on the trained model):

```json
{
  "status": "success",
  "prediction": 543390.27,
  "currency": "USD",
  "input": {
    "area_sqft": 1800.0,
    "bedrooms": 3.0,
    "bathrooms": 2.0,
    "age_years": 10.0,
    "location_score": 7.0
  }
}
```

Other endpoints:

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/` | GET/POST | Browser form (also works without JavaScript) |
| `/api/predict` | POST | JSON prediction |
| `/api/model` | GET | Model type, features, and metrics |
| `/health` | GET | Container health check |

Health check:

```powershell
Invoke-RestMethod http://localhost:5001/health | ConvertTo-Json
```

### 5. Inspect the container logs

```powershell
docker logs house-price-app
docker logs -f house-price-app
```

You should see Gunicorn startup lines and request logs for the form/API calls.

### 6. Stop and restart the container

```powershell
docker stop house-price-app
docker ps -a
docker start house-price-app
docker ps
```

Reload <http://localhost:5001> and run another prediction to confirm it still
works after restart.

### 7. Verify the model inside the image (optional)

The trained model is already included in `model/`. To prove the image contains
the same artifacts, you can copy them out into a temporary folder:

```powershell
docker create --name hp-extract house-price-ml:1.0
docker cp hp-extract:/app/model/house_price_model.joblib .\model\
docker cp hp-extract:/app/model/model_metadata.json .\model\
docker rm hp-extract
```

The extracted files will be identical to the ones already in `model/`.

## Deliverables checklist

- [ ] Python source: `app.py`, `train_model.py`, `data/generate_dataset.py`
- [ ] Trained model: `model/house_price_model.joblib` (included) and `model/model_metadata.json`
- [ ] `Dockerfile`
- [ ] `requirements.txt`
- [ ] Screenshot of `docker ps` showing the running container
- [ ] Screenshot of the web UI with a prediction result
- [ ] Screenshot of API response (browser or API client)
- [ ] Screenshot of `docker logs house-price-app`

## Notes

- The dataset is synthetic and included for reproducibility; it requires no
  external downloads. Metrics are shown on the web page.
- Port 5001 is used on the host because 5000 is often occupied on Windows;
  inside the container the app still listens on 5000.
- If port 5001 is busy, map another host port, for example `-p 5050:5000`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `port is already allocated` | Use a different host port, e.g. `-p 5050:5000`, then open that port |
| Build fails while installing packages | Check internet access to PyPI and try again |
| `/health` returns 503 | The model file is missing; rebuild the image or run `train_model.py` |
| `docker logs` shows model error | Rebuild with `docker build -t house-price-ml:1.0 .` and recreate the container |
| Training metrics look low/high | The data is synthetic; increase rows/depth in `train_model.py` only if you want to experiment |
