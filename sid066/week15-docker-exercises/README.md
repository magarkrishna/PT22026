# Week 15 — Docker and Containerization: Complete Exercise Solutions

This folder contains working starter projects for **all required exercises** in
*Professional Training – Intermediate Level, Practical Exercises: Docker and
Containerization*.

> **Optional Exercise 4 (GitHub profile/homepage) is intentionally skipped.**

| # | Deliverable | Folder | App URL | Main technology |
| --- | --- | --- | --- | --- |
| Exercise 1 | Portfolio website | `exercise1-portfolio/` | <http://localhost:8080> | Nginx + HTML/CSS/JS |
| Exercise 2 | WordPress site | `exercise2-wordpress/` | <http://localhost:8081> | WordPress + MySQL |
| Exercise 3 | Student Management System | `exercise3-student-management/` | <http://localhost:8082> | PHP/Apache + MySQL |
| Homework 5 | House Price Prediction | `homework5-ml-prediction/` | <http://localhost:5001> | Flask + scikit-learn |
| Homework 6 | Online Book Management | `homework6-book-management/` | <http://localhost:8083> | Nginx + Node.js + MySQL |

Each project folder has its own `README.md` with detailed commands,
verification steps, screenshots checklist, and troubleshooting.

## 1. Before you start

1. Start **Docker Desktop** and wait until it says the engine is running.
2. Verify in PowerShell:

   ```powershell
   docker version
   docker compose version
   ```

   `docker version` should show both a Client and a Server section. If it shows
   "failed to connect" or the pipe is missing, Docker Desktop is not running.

3. Make sure the ports below are free: **8080, 8081, 8082, 8083, 5001**.
4. The first build of each project needs internet access to pull base images and
   install packages.
5. Run commands from inside the relevant project folder. The commands below use
   PowerShell.

> The projects use dummy local passwords in `.env` files. They are fine for these
> exercises but must be changed for any real deployment.

Each section below starts from this `week15-docker-exercises` folder. If you are
following the sections in one PowerShell window, run `cd ..` after finishing a
section to return here, or open a fresh terminal for the next project.

## 2. Run each exercise step by step

### Exercise 1 — Portfolio website

```powershell
cd exercise1-portfolio
docker build -t portfolio:1.0 .
docker run -d --name portfolio -p 8080:80 portfolio:1.0
docker ps
```

Open <http://localhost:8080>.

Stop, remove, and rebuild:

```powershell
docker stop portfolio
docker rm portfolio
docker build -t portfolio:1.0 .
docker run -d --name portfolio -p 8080:80 portfolio:1.0
```

Details: [`exercise1-portfolio/README.md`](exercise1-portfolio/README.md)

### Exercise 2 — WordPress with Docker Compose

```powershell
cd exercise2-wordpress
docker compose up -d
docker compose ps
```

Wait until `wordpress-db` is healthy. Open <http://localhost:8081> and finish the
WordPress installer. Then create at least three pages (for example Home, About,
and Services) and set Home as the static homepage.

Stop/remove containers and verify data is preserved:

```powershell
docker compose down
docker compose up -d
```

Full instructions: [`exercise2-wordpress/README.md`](exercise2-wordpress/README.md)

### Exercise 3 — Student Management System (PHP + MySQL)

```powershell
cd exercise3-student-management
docker compose up -d --build
docker compose ps
```

Open <http://localhost:8082> and test add, view, edit, and delete. Health check:
<http://localhost:8082/health.php>.

Restart and confirm records persist:

```powershell
docker compose restart
```

Full instructions: [`exercise3-student-management/README.md`](exercise3-student-management/README.md)

### Homework 5 — Containerized ML app

```powershell
cd homework5-ml-prediction
docker build -t house-price-ml:1.0 .
docker run -d --name house-price-app -p 5001:5000 house-price-ml:1.0
docker logs house-price-app
```

Open <http://localhost:5001> and test a prediction. The Docker build trains the
model automatically if `model/house_price_model.joblib` is not already present.

Test the JSON API:

```powershell
$body = '{"area_sqft": 1800, "bedrooms": 3, "bathrooms": 2, "age_years": 10, "location_score": 7}'
Invoke-RestMethod -Method Post -Uri http://localhost:5001/api/predict `
  -ContentType 'application/json' -Body $body | ConvertTo-Json
```

Full instructions: [`homework5-ml-prediction/README.md`](homework5-ml-prediction/README.md)

### Homework 6 — Multi-container Book Management System

```powershell
cd homework6-book-management
docker compose up -d --build
docker compose ps
```

Open <http://localhost:8083>. Test adding, editing, deleting, searching, and
filtering books. Then restart and confirm persistence:

```powershell
docker compose down
docker compose up -d
```

Full instructions: [`homework6-book-management/README.md`](homework6-book-management/README.md)

## 3. Verify all projects quickly

| Check | URL or command | Expected result |
| --- | --- | --- |
| Portfolio | <http://localhost:8080> | Portfolio with Home/About/Projects/Contact |
| WordPress | <http://localhost:8081> | WordPress site with your pages |
| Student app | <http://localhost:8082> | Student directory |
| PHP↔MySQL | <http://localhost:8082/health.php> | `"database": "connected"` |
| ML web app | <http://localhost:5001> | Prediction form and result |
| ML health | <http://localhost:5001/health> | `"model_loaded": true` |
| Book app | <http://localhost:8083> | BookHub dashboard |
| Book API health | <http://localhost:8083/api/health> | `"database": "connected"` |
| Running containers | `docker ps` | All exercise containers running |

If a WordPress page has not yet been created, that is the only manual content
step; the application itself starts from Docker Compose.

## 4. Screenshots

The assignment requires screenshots. They cannot be generated without actually
running Docker, so capture them yourself after launching the containers. A
detailed checklist with suggested file names is in
[`docs/screenshots/README.md`](docs/screenshots/README.md).

At a minimum capture:

- `docker ps` / `docker compose ps` with the running containers
- Each application page in a browser
- Exercise 2 WordPress admin page list with at least three pages
- Student app health endpoint
- Homework 6 API health/database proof and logs
- Persistence after restart for Exercises 2, 3, and Homework 6

## 5. Submit with Git and a pull request

The instructor's repository is <https://github.com/xahiru/PT22026/>.

1. Open that repository on GitHub and click **Fork** (so you have your own
   remote copy).
2. Clone your fork and create a branch:

   ```powershell
   git clone https://github.com/<your-github-username>/PT22026.git
   cd PT22026
   git checkout -b week15-docker-exercises
   ```

3. Copy the `week15-docker-exercises` folder from this workspace into **your
   personal homework folder** inside the cloned repository. Follow your
   instructor's folder naming convention if one was provided.
4. Add the screenshots under `week15-docker-exercises/docs/screenshots/`.
   Remove generated junk (`node_modules`, `__pycache__`, `.venv`, logs) if it
   accidentally got copied.
5. Commit and push:

   ```powershell
   git add .
   git status
   git commit -m "Complete Week 15 Docker and containerization exercises"
   git push -u origin week15-docker-exercises
   ```

6. On GitHub, open a **pull request** from your branch in your fork to
   `xahiru/PT22026` (base branch `main`). Describe what you completed and mention
   that optional Exercise 4 was skipped.

## 6. Project notes

- The WordPress site content (pages and homepage) is created inside the
  WordPress admin UI after the containers are running. This is expected for
  Exercise 2. A custom menu is optional; the default block theme may not have
  **Appearance → Menus**.
- The Homework 5 model is trained from an included synthetic dataset, and the
  trained artifact (`model/house_price_model.joblib`) is included in this folder.
  The Dockerfile retrains automatically if the artifact is missing.
- `.env` files contain local-only credentials. Never commit real credentials to
  a public repository.
- Compose files use named volumes so `docker compose down` keeps data, while
  `docker compose down -v` intentionally deletes it.

## 7. Cleanup

Stop projects individually (run from this folder):

```powershell
docker compose -f exercise2-wordpress/docker-compose.yml down
docker compose -f exercise3-student-management/docker-compose.yml down
docker compose -f homework6-book-management/docker-compose.yml down

# Exercise 1 and Homework 5 (single containers)
docker rm -f portfolio house-price-app
```

To remove saved data as well, add `-v` to the Compose `down` commands. This
deletes the database volumes and cannot be undone.
